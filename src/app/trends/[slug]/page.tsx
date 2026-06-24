import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { SignalList } from "@/components/signal/SignalList";
import Link from "next/link";
import type { Metadata } from "next";
import { cacheGet, cacheSet } from "@/lib/cache";
import { Prisma } from "@prisma/client";
import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";
import { getPremiumAccess } from "@/lib/premium-access";

export const dynamic = "force-dynamic";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://techpulse.io";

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
    reports: {
      select: {
        id: true;
        period: true;
        summary: true;
        futureOutlook: true;
        createdAt: true;
      };
      orderBy: { createdAt: "desc" };
      take: 5;
    };
  };
}>;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const trend = await prisma.trend.findUnique({
    where: { slug },
    select: { name: true, description: true, signalCount: true, momentumScore: true },
  });

  if (!trend) return { title: "Not Found" };

  return {
    title: `${trend.name} — Trend Intelligence`,
    description:
      trend.description ||
      `${trend.name} trend: ${trend.signalCount} signals, momentum ${Math.round(trend.momentumScore)}.`,
    openGraph: {
      title: `${trend.name} — Trend Intelligence`,
      description: trend.description || `Track the ${trend.name} trend on TechPulse.`,
      type: "website",
      url: `${APP_URL}/trends/${slug}`,
    },
    alternates: { canonical: `${APP_URL}/trends/${slug}` },
  };
}

async function getTrendBySlug(slug: string) {
  const cacheKey = `trend:${slug}`;
  const cached = await cacheGet<TrendWithSignals>(cacheKey);
  if (cached) return cached;

  const result = await prisma.trend.findUnique({
    where: { slug },
    include: {
      trendSignals: {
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
      reports: {
        select: {
          id: true,
          period: true,
          summary: true,
          futureOutlook: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 5,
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
  const access = await getPremiumAccess();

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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              name: trend.name,
              description: trend.description || `Trend intelligence for ${trend.name}`,
              url: `${APP_URL}/trends/${slug}`,
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: trend.signalCount,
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

        {access.hasPremium && trend.reports && trend.reports.length > 0 && (
          <div className="mt-12 border-t border-[var(--border)] pt-8">
            <h2 className="mb-6 text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
              Trend Intelligence Reports
            </h2>
            <div className="space-y-4">
              {trend.reports.map((report) => (
                <div key={report.id} className="rounded-md border border-[var(--border)] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-[0.12em] text-[var(--muted)] uppercase">
                      {report.period} report
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      {new Date(report.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[var(--foreground)]">
                    {report.summary}
                  </p>
                  {report.futureOutlook && (
                    <div className="mt-3 rounded bg-[var(--accent-soft)] p-3">
                      <div className="text-[10px] font-semibold tracking-[0.12em] text-[var(--muted)] uppercase">
                        Outlook
                      </div>
                      <p className="mt-1 text-sm text-[var(--foreground)]">
                        {report.futureOutlook}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        {!access.hasPremium && trend.reports && trend.reports.length > 0 && (
          <div className="mt-12 border-t border-[var(--border)] pt-8">
            <h2 className="mb-4 text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
              Trend Intelligence Reports
            </h2>
            <div className="rounded-md border border-[var(--border)] p-5 text-sm text-[var(--muted)]">
              Premium subscribers can read trend reports and future outlooks.
              <Link href="/pricing" className="ml-2 text-[var(--link)]">
                View plans
              </Link>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
