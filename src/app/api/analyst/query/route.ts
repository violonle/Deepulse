import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasAccess } from "@/lib/plan-gate";
import { trackEvent } from "@/lib/personalization";

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { plan: true } });
  if (!hasAccess(user?.plan ?? "free", "premium")) {
    return NextResponse.json({ error: "Premium required" }, { status: 403 });
  }

  const { query } = await request.json();
  if (typeof query !== "string" || query.trim().length < 3) {
    return NextResponse.json({ error: "query required" }, { status: 400 });
  }

  const normalizedQuery = query.trim();
  const terms = normalizedQuery
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term.length > 2)
    .slice(0, 6);

  const signalFilters = terms.flatMap((term) => [
    { article: { title: { contains: term, mode: "insensitive" as const } } },
    { summary: { contains: term, mode: "insensitive" as const } },
  ]);

  const [signals, trends, reports] = await Promise.all([
    prisma.signal.findMany({
      where: signalFilters.length > 0 ? { OR: signalFilters } : undefined,
      include: {
        article: {
          include: { source: true },
        },
      },
      orderBy: [{ overallScore: "desc" }, { createdAt: "desc" }],
      take: 8,
    }),
    prisma.trend.findMany({
      where:
        terms.length > 0
          ? {
              OR: terms.map((term) => ({
                name: { contains: term, mode: "insensitive" as const },
              })),
            }
          : undefined,
      orderBy: { momentumScore: "desc" },
      take: 5,
    }),
    prisma.trendReport.findMany({
      where:
        terms.length > 0
          ? {
              OR: terms.map((term) => ({
                summary: { contains: term, mode: "insensitive" as const },
              })),
            }
          : undefined,
      include: { trend: true },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  const leadSignals = signals.slice(0, 3);
  const answer = [
    `Question: ${normalizedQuery}`,
    "",
    leadSignals.length > 0
      ? `Current read: ${leadSignals.map((signal) => signal.article.title).join(" / ")}.`
      : "Current read: no direct signal match was found, so treat this as a weak-signal query.",
    trends.length > 0
      ? `Trend pressure: ${trends.map((trend) => `${trend.name} (${Math.round(trend.momentumScore)})`).join(", ")}.`
      : "Trend pressure: no matching active trend is currently indexed.",
    reports.length > 0
      ? `Report context: ${reports.map((report) => `${report.trend.name}: ${report.summary}`).join(" ")}`
      : "Report context: no matching trend report is available yet.",
    "",
    "Suggested next step: review the cited signals, then add the most relevant company/topic to a Premium watchlist if this question needs ongoing monitoring.",
  ].join("\n");

  await trackEvent({
    userId,
    eventType: "analyst_query",
    searchQuery: normalizedQuery,
    metadata: {
      signalIds: signals.map((signal) => signal.id),
      trendIds: trends.map((trend) => trend.id),
      reportIds: reports.map((report) => report.id),
    },
  });

  return NextResponse.json({
    answer,
    citations: {
      signals: signals.map((signal) => ({
        id: signal.id,
        slug: signal.slug,
        title: signal.article.title,
        source: signal.article.source.name,
        score: signal.overallScore,
      })),
      trends: trends.map((trend) => ({
        id: trend.id,
        slug: trend.slug,
        name: trend.name,
        momentumScore: trend.momentumScore,
      })),
      reports: reports.map((report) => ({
        id: report.id,
        trend: report.trend.name,
        period: report.period,
      })),
    },
  });
}
