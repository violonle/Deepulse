import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CategoryBadge } from "@/components/signal/CategoryBadge";
import { ScoreBadge } from "@/components/signal/ScoreBadge";
import { SignalList } from "@/components/signal/SignalList";
import { BookmarkButton } from "@/components/signal/BookmarkButton";
import Link from "next/link";
import type { Metadata } from "next";
import { cacheGet, cacheSet } from "@/lib/cache";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

type SignalWithArticle = Prisma.SignalGetPayload<{
  select: {
    id: true;
    slug: true;
    category: true;
    summary: true;
    whyItMatters: true;
    tags: true;
    entities: true;
    importanceScore: true;
    noveltyScore: true;
    trendScore: true;
    recencyScore: true;
    overallScore: true;
    viewCount: true;
    createdAt: true;
    article: {
      select: {
        title: true;
        url: true;
        publishedAt: true;
        source: { select: { name: true; homepageUrl: true } };
      };
    };
    topicSignals: {
      select: { topic: { select: { name: true; slug: true } } };
    };
  };
}>;

type SignalWithArticleSummary = Prisma.SignalGetPayload<{
  select: {
    id: true;
    slug: true;
    category: true;
    summary: true;
    overallScore: true;
    tags: true;
    article: {
      select: { title: true; publishedAt: true; source: { select: { name: true } } };
    };
  };
}>;

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://techpulse.io";

function toValidDate(value: Date | string | number | null | undefined) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getStringArray(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function getWhyItMattersPoints(value: unknown) {
  if (!value || typeof value !== "object" || !("points" in value)) return [];
  return getStringArray((value as { points?: unknown }).points);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const signal = await prisma.signal.findFirst({
    where: { slug, status: "published" },
    select: {
      slug: true,
      summary: true,
      article: {
        select: { title: true, url: true, publishedAt: true },
      },
    },
  });

  if (!signal) return { title: "Not Found" };

  const publishedAt = toValidDate(signal.article.publishedAt);

  return {
    title: signal.article.title,
    description: signal.summary,
    openGraph: {
      title: signal.article.title,
      description: signal.summary,
      type: "article",
      url: `${APP_URL}/news/${signal.slug}`,
      siteName: "TechPulse",
      publishedTime: publishedAt?.toISOString(),
    },
    twitter: {
      card: "summary_large_image",
      title: signal.article.title,
      description: signal.summary,
    },
    alternates: {
      canonical: `${APP_URL}/news/${signal.slug}`,
    },
  };
}

async function getSignalBySlug(slug: string) {
  const cacheKey = `signal:${slug}`;
  const cached = await cacheGet<SignalWithArticle>(cacheKey);
  if (cached) return cached;

  const result = await prisma.signal.findFirst({
    where: { slug, status: "published" },
    select: {
      id: true,
      slug: true,
      category: true,
      summary: true,
      whyItMatters: true,
      tags: true,
      entities: true,
      importanceScore: true,
      noveltyScore: true,
      trendScore: true,
      recencyScore: true,
      overallScore: true,
      viewCount: true,
      createdAt: true,
      article: {
        select: {
          title: true,
          url: true,
          publishedAt: true,
          source: { select: { name: true, homepageUrl: true } },
        },
      },
      topicSignals: {
        select: { topic: { select: { name: true, slug: true } } },
      },
    },
  });

  if (result) {
    await cacheSet(cacheKey, result);
  }
  return result;
}

async function getRelatedSignals(category: string, signalId: string) {
  const cacheKey = `signal:${signalId}:related`;
  const cached = await cacheGet<SignalWithArticleSummary[]>(cacheKey);
  if (cached) return cached;

  const result = await prisma.signal.findMany({
    where: {
      category: category as never,
      id: { not: signalId },
      status: "published",
    },
    select: {
      id: true,
      slug: true,
      category: true,
      summary: true,
      overallScore: true,
      tags: true,
      article: {
        select: { title: true, publishedAt: true, source: { select: { name: true } } },
      },
    },
    orderBy: { overallScore: "desc" },
    take: 5,
  });

  await cacheSet(cacheKey, result);
  return result;
}

export default async function SignalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const signal = await getSignalBySlug(slug);

  if (!signal) notFound();

  const publishedAt = toValidDate(signal.article.publishedAt);
  const tags = getStringArray(signal.tags);
  const whyItMattersPoints = getWhyItMattersPoints(signal.whyItMatters);
  const topics = signal.topicSignals.map((ts) => ts.topic);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: signal.article.title,
    description: signal.summary,
    author: { "@type": "Organization", name: "TechPulse" },
    publisher: {
      "@type": "Organization",
      name: "TechPulse",
      logo: { "@type": "ImageObject", url: `${APP_URL}/logo.png` },
    },
    ...(publishedAt ? { datePublished: publishedAt.toISOString() } : {}),
    mainEntityOfPage: `${APP_URL}/news/${signal.slug}`,
    about: signal.topicSignals.map((ts) => ({
      "@type": "Thing",
      name: ts.topic.name,
    })),
  };

  await prisma.signal.update({
    where: { id: signal.id },
    data: { viewCount: { increment: 1 } },
  });

  const related = await getRelatedSignals(signal.category, signal.id);

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] text-[var(--link)] uppercase hover:underline"
        >
          &larr; Back to feed
        </Link>

        <div className="mb-5 flex items-center gap-3 text-xs text-[var(--muted)]">
          <CategoryBadge category={signal.category} />
          <span>{signal.article.source.name}</span>
          <span>&middot;</span>
          {publishedAt && (
            <time>
              {publishedAt.toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </time>
          )}
        </div>

        <h1 className="editorial-headline text-4xl leading-tight text-[var(--foreground)] md:text-5xl">
          {signal.article.title}
        </h1>

        <div className="mt-6 flex items-center gap-6 border-b border-[var(--border)] pb-6">
          <div>
            <div className="text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
              Overall
            </div>
            <ScoreBadge score={signal.overallScore} />
          </div>
          <div>
            <div className="text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
              Importance
            </div>
            <ScoreBadge score={signal.importanceScore} />
          </div>
          <div>
            <div className="text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
              Novelty
            </div>
            <ScoreBadge score={signal.noveltyScore} />
          </div>
          <div>
            <div className="text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
              Trend
            </div>
            <ScoreBadge score={signal.trendScore} />
          </div>
        </div>

        <section className="border-b border-[var(--border)] py-6">
          <h2 className="text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
            Summary
          </h2>
          <p className="mt-3 text-sm leading-7 text-[var(--foreground)]">{signal.summary}</p>
        </section>

        <section className="border-b border-[var(--border)] py-6">
          <h2 className="text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
            Why It Matters
          </h2>
          <ul className="mt-3 space-y-2">
            {whyItMattersPoints.map((point, i) => (
              <li key={i} className="flex gap-2 text-sm text-[var(--foreground)]">
                <span className="mt-0.5 text-[var(--accent)]">&bull;</span>
                {point}
              </li>
            ))}
          </ul>
        </section>

        {tags.length > 0 && (
          <div className="border-b border-[var(--border)] py-4">
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {topics.length > 0 && (
          <div className="border-b border-[var(--border)] py-4">
            <div className="flex flex-wrap gap-2">
              {topics.map((topic) => (
                <Link
                  key={topic.slug}
                  href={`/topic/${topic.slug}`}
                  className="border border-[var(--accent)] px-3 py-1 text-xs text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                >
                  {topic.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={signal.article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-[var(--background)] hover:opacity-90"
          >
            Read Original &rarr;
          </a>
          <BookmarkButton signalId={signal.id} />
        </div>

        {related.length > 0 && (
          <div className="mt-12 border-t border-[var(--border)] pt-8">
            <h2 className="mb-6 text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
              Related Signals
            </h2>
            <SignalList signals={related as never} />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
