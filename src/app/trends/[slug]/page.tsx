import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { SignalList } from "@/components/signal/SignalList";
import Link from "next/link";
import { cacheGet, cacheSet } from "@/lib/cache";
import { Prisma } from "@prisma/client";
import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";

type TrendWithSignals = Prisma.TrendGetPayload<{
  include: {
    trendSignals: {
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

async function getTrendBySlug(slug: string) {
  const cacheKey = `trend:${slug}`;
  const cached = await cacheGet<TrendWithSignals>(cacheKey);
  if (cached) return cached;

  const result = await prisma.trend.findUnique({
    where: { slug },
    include: {
      trendSignals: {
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

export default async function TrendPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const trend = await getTrendBySlug(slug);

  if (!trend) notFound();

  const signals = trend.trendSignals.map((ts) => ({
    ...ts.signal,
    article: ts.signal.article,
  }));

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Momentum">
            <span className="font-mono text-2xl text-[var(--score)]">
              {Math.round(trend.momentumScore)}
            </span>
          </RailSection>
          <RailSection title="Trend Scope">
            Trends group related signals and expose momentum from the existing ranking layer.
          </RailSection>
        </InfoRail>
      }
    >
      <div className="mx-auto max-w-4xl">
        <Link href="/trending" className="mb-5 inline-block text-sm text-[var(--link)]">
          Back to trending
        </Link>

        <PageHeader
          eyebrow="Trend"
          title={trend.name}
          description={trend.description || "Signals mapped to this active trend."}
          meta={
            <div className="flex items-center gap-3 text-sm text-[var(--muted)]">
              <span>{trend.signalCount} signals</span>
              <span>·</span>
              <span>Momentum: {Math.round(trend.momentumScore)}</span>
            </div>
          }
        />

        <div className="mt-8">
          <SignalList signals={signals as never} />
        </div>
      </div>
    </AppShell>
  );
}
