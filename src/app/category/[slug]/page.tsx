import { prisma } from "@/lib/prisma";
import { SignalList } from "@/components/signal/SignalList";
import Link from "next/link";
import type { Metadata } from "next";
import { cacheGet, cacheSet } from "@/lib/cache";
import { Prisma } from "@prisma/client";
import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";
import { EventTracker } from "@/components/analytics/EventTracker";

export const dynamic = "force-dynamic";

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

const CATEGORY_NAMES: Record<string, string> = {
  ai: "Artificial Intelligence",
  ev: "Electric Vehicles",
  energy: "Energy Transition",
  climate_tech: "Climate Technology",
  robotics: "Robotics",
  semiconductors: "Semiconductors",
  space: "Commercial Space",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const name = CATEGORY_NAMES[slug] || slug;

  return {
    title: name,
    description: `Latest ${name} signals on TechPulse`,
    openGraph: {
      title: name,
      description: `Latest ${name} signals on TechPulse`,
      type: "website",
      url: `${APP_URL}/category/${slug}`,
    },
    alternates: { canonical: `${APP_URL}/category/${slug}` },
  };
}

async function getCategorySignals(slug: string) {
  const cacheKey = `feed:category:${slug}`;
  const cached = await cacheGet<SignalWithArticleSummary[]>(cacheKey);
  if (cached) return cached;

  const result = (await prisma.signal.findMany({
    where: { category: slug as never, status: "published" },
    select: {
      id: true,
      slug: true,
      category: true,
      summary: true,
      overallScore: true,
      tags: true,
      article: {
        select: {
          title: true,
          publishedAt: true,
          source: { select: { name: true } },
        },
      },
    },
    orderBy: { overallScore: "desc" },
    take: 50,
  })) as SignalWithArticleSummary[];

  await cacheSet(cacheKey, result);
  return result;
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const signals = await getCategorySignals(slug);
  const categoryName = CATEGORY_NAMES[slug] || slug;

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Category Lens">
            This view keeps ranking inside one domain, using the existing `overallScore` ordering
            for category feeds.
          </RailSection>
          <RailSection title="Available Categories">
            AI, EV, energy, climate tech, robotics, semiconductors, and space match the current
            signal taxonomy.
          </RailSection>
        </InfoRail>
      }
    >
      <EventTracker eventType="category_view" category={slug} />
      <div className="mx-auto max-w-4xl">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              name: `${categoryName} — TechPulse`,
              description: `Top ranked signals in ${categoryName}`,
              url: `${APP_URL}/category/${slug}`,
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: signals.length,
                itemListElement: signals.slice(0, 10).map((s, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  url: `${APP_URL}/news/${s.slug}`,
                  name: s.article.title,
                })),
              },
            }),
          }}
        />

        <PageHeader
          eyebrow="Category"
          title={categoryName}
          description={`Top ranked signals in ${categoryName}, grouped by the existing signal category model.`}
        />

        <nav className="mt-6 flex flex-wrap gap-2 text-sm">
          {Object.entries(CATEGORY_NAMES).map(([key, name]) => (
            <Link
              key={key}
              href={`/category/${key}`}
              className={`border px-3 py-1 text-xs tracking-[0.08em] uppercase transition ${
                key === slug
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)]"
                  : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
              }`}
            >
              {name}
            </Link>
          ))}
        </nav>

        <div className="mt-8">
          <SignalList signals={signals as never} />
        </div>
      </div>
    </AppShell>
  );
}
