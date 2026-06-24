import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { SignalList } from "@/components/signal/SignalList";
import Link from "next/link";
import type { Metadata } from "next";
import { cacheGet, cacheSet } from "@/lib/cache";
import { Prisma } from "@prisma/client";
import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";
import { TopicFollowButton } from "@/components/topic/TopicFollowButton";

export const dynamic = "force-dynamic";

type TopicWithSignals = Prisma.TopicGetPayload<{
  include: {
    topicSignals: {
      select: {
        signal: {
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
        };
      };
    };
  };
}>;

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://techpulse.io";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const topic = await prisma.topic.findUnique({
    where: { slug },
    select: { name: true, description: true, signalCount: true },
  });

  if (!topic) return { title: "Not Found" };

  return {
    title: topic.name,
    description: topic.description || `Latest signals about ${topic.name} on TechPulse`,
    openGraph: {
      title: topic.name,
      description: topic.description || `Latest signals about ${topic.name}`,
      type: "website",
      url: `${APP_URL}/topic/${slug}`,
    },
    alternates: { canonical: `${APP_URL}/topic/${slug}` },
  };
}

async function getTopicBySlug(slug: string) {
  const cacheKey = `topic:${slug}`;
  const cached = await cacheGet<TopicWithSignals>(cacheKey);
  if (cached) return cached;

  const result = await prisma.topic.findUnique({
    where: { slug },
    include: {
      topicSignals: {
        where: { signal: { status: "published" } },
        select: {
          signal: {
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
          },
        },
        orderBy: { signal: { createdAt: "desc" } },
        take: 30,
      },
    },
  });

  if (result) {
    await cacheSet(cacheKey, result);
  }
  return result;
}

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const topic = await getTopicBySlug(slug);

  if (!topic) notFound();

  const signals = topic.topicSignals.map((ts) => ({
    ...ts.signal,
    article: ts.signal.article,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: topic.name,
    description: topic.description,
    url: `${APP_URL}/topic/${topic.slug}`,
  };

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Topic Entity">
            Topics are entity mappings generated from signal tags and extracted entities. They
            organize related signals without replacing sources.
          </RailSection>
          <RailSection title="Signal Count">
            {topic.signalCount} signal{topic.signalCount !== 1 ? "s" : ""} are currently mapped to
            this topic.
          </RailSection>
        </InfoRail>
      }
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="mb-5 inline-block text-sm text-[var(--link)]">
          Back to briefing
        </Link>

        <PageHeader
          eyebrow="Topic"
          title={topic.name}
          description={topic.description || `Latest signals mapped to ${topic.name}.`}
          meta={
            <span className="text-sm text-[var(--muted)]">
              {topic.signalCount} signal{topic.signalCount !== 1 ? "s" : ""}
            </span>
          }
          actions={<TopicFollowButton slug={topic.slug} />}
        />

        <div className="mt-8">
          <SignalList signals={signals as never} />
        </div>
      </div>
    </AppShell>
  );
}
