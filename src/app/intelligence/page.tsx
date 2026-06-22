import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";
import { redirect } from "next/navigation";
import { getPremiumAccess } from "@/lib/premium-access";

export const dynamic = "force-dynamic";

async function getIntelligenceData() {
  const [reports, trends] = await Promise.all([
    prisma.trendReport.findMany({
      include: {
        trend: {
          select: { name: true, slug: true, momentumScore: true, signalCount: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    prisma.trend.findMany({
      where: { isActive: true },
      orderBy: { momentumScore: "desc" },
      take: 6,
    }),
  ]);

  return { reports, trends };
}

export default async function IntelligencePage() {
  const access = await getPremiumAccess();
  if (!access.userId) {
    redirect("/sign-in?redirect=/intelligence");
  }
  if (!access.hasPremium) {
    redirect("/pricing?from=/intelligence");
  }

  const { reports, trends } = await getIntelligenceData();

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Trend Radar">
            {trends.length === 0
              ? "No active trends yet."
              : trends.map((trend) => (
                  <Link
                    key={trend.id}
                    href={`/trends/${trend.slug}`}
                    className="mb-3 block border-b border-[var(--border)] pb-3 last:mb-0 last:border-b-0"
                  >
                    <span className="block text-sm text-[var(--foreground)]">{trend.name}</span>
                    <span className="mt-1 block text-xs text-[var(--muted)]">
                      {Math.round(trend.momentumScore)} momentum · {trend.signalCount} signals
                    </span>
                  </Link>
                ))}
          </RailSection>
          <RailSection title="AI Analyst">
            Ask a focused question against the current signal and trend corpus.
            <Link href="/intelligence/analyst" className="mt-3 block text-[var(--link)]">
              Open analyst
            </Link>
          </RailSection>
        </InfoRail>
      }
    >
      <div className="mx-auto max-w-5xl">
        <PageHeader
          eyebrow="Premium Intelligence"
          title="Intelligence Desk"
          description="Trend reports, alert-ready monitoring, and analyst workflows built on top of the news signal layer."
          actions={
            <div className="flex gap-2">
              <Link
                href="/watchlists"
                className="inline-flex h-10 items-center rounded-md border border-[var(--border)] px-4 text-sm text-[var(--foreground)] hover:border-[var(--border-strong)]"
              >
                Watchlists
              </Link>
              <Link
                href="/intelligence/analyst"
                className="inline-flex h-10 items-center rounded-md bg-[var(--foreground)] px-4 text-sm text-[var(--background)] hover:opacity-90"
              >
                AI Analyst
              </Link>
            </div>
          }
        />

        <section className="mt-8">
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-sm font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">
              Trend Reports
            </h2>
            <span className="text-xs text-[var(--muted)]">{reports.length} reports</span>
          </div>

          {reports.length === 0 ? (
            <div className="border-y border-[var(--border)] py-12 text-center text-sm text-[var(--muted)]">
              No generated trend reports yet. Reports will appear here after the intelligence
              pipeline imports or generates them.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {reports.map((report) => (
                <article key={report.id} className="rounded-md border border-[var(--border)] p-5">
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href={`/trends/${report.trend.slug}`}
                      className="text-sm font-medium text-[var(--foreground)] hover:text-[var(--link)]"
                    >
                      {report.trend.name}
                    </Link>
                    <span className="text-[10px] tracking-[0.12em] text-[var(--muted)] uppercase">
                      {report.period}
                    </span>
                  </div>
                  <p className="mt-4 line-clamp-4 text-sm leading-6 text-[var(--muted)]">
                    {report.summary}
                  </p>
                  {report.futureOutlook && (
                    <p className="mt-4 border-t border-[var(--border)] pt-4 text-sm leading-6 text-[var(--foreground)]">
                      {report.futureOutlook}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
