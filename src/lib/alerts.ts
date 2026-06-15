import { AlertRule, Prisma, Watchlist } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { extractEntityCompanies, normalizeCompanyName } from "@/lib/follows";

type WatchlistMatcherInput = Pick<Watchlist, "type" | "keyword">;

type SignalMatcherInput = {
  id: string;
  tags: Prisma.JsonValue;
  entities: Prisma.JsonValue | null;
  summary?: string | null;
  article?: { title?: string | null } | null;
};

type AlertRuleWithWatchlist = AlertRule & {
  watchlist: Watchlist;
};

export type AlertEvaluationSignal = {
  id: string;
  slug: string;
  title: string;
  overallScore: number;
  trendScore: number;
};

export type AlertEvaluationReport = {
  id: string;
  trendId: string;
  trendName: string;
  summary: string;
};

export type AlertEvaluationResult = {
  alertRuleId: string;
  alertType: AlertRule["alertType"];
  watchlistId: string;
  keyword: string;
  signalMatches: AlertEvaluationSignal[];
  reportMatches: AlertEvaluationReport[];
  pendingDeliveryCount: number;
};

function normalizeKeyword(value: string) {
  return value.trim().toLowerCase();
}

function jsonStringArray(value: Prisma.JsonValue) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function textIncludesKeyword(text: string | null | undefined, keyword: string) {
  const normalizedKeyword = normalizeKeyword(keyword);
  if (!normalizedKeyword) return false;
  return (text || "").toLowerCase().includes(normalizedKeyword);
}

export function matchesWatchlistSignal(
  watchlist: WatchlistMatcherInput,
  signal: SignalMatcherInput
) {
  const keyword = normalizeKeyword(watchlist.keyword);
  if (!keyword) return false;

  const tags = jsonStringArray(signal.tags);
  const companies = extractEntityCompanies(signal.entities);
  const title = signal.article?.title || "";
  const summary = signal.summary || "";

  if (watchlist.type === "company") {
    return (
      companies.some((company) => normalizeCompanyName(company) === keyword) ||
      textIncludesKeyword(title, keyword) ||
      textIncludesKeyword(summary, keyword)
    );
  }

  return (
    tags.some((tag) => textIncludesKeyword(tag, keyword)) ||
    companies.some((company) => textIncludesKeyword(company, keyword)) ||
    textIncludesKeyword(title, keyword) ||
    textIncludesKeyword(summary, keyword)
  );
}

function reportMatchesWatchlist(
  watchlist: WatchlistMatcherInput,
  report: {
    summary: string;
    futureOutlook?: string | null;
    trend: { name: string; slug: string; description?: string | null };
  }
) {
  const keyword = normalizeKeyword(watchlist.keyword);
  if (!keyword) return false;

  return (
    textIncludesKeyword(report.trend.name, keyword) ||
    textIncludesKeyword(report.trend.slug, keyword) ||
    textIncludesKeyword(report.trend.description, keyword) ||
    textIncludesKeyword(report.summary, keyword) ||
    textIncludesKeyword(report.futureOutlook, keyword)
  );
}

export async function evaluateAlertRules(options?: { since?: Date; alertRuleId?: string }) {
  const since = options?.since ?? new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [alertRules, recentSignals, recentReports] = await Promise.all([
    prisma.alertRule.findMany({
      where: {
        enabled: true,
        ...(options?.alertRuleId ? { id: options.alertRuleId } : {}),
      },
      include: { watchlist: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.signal.findMany({
      where: { createdAt: { gte: since } },
      select: {
        id: true,
        slug: true,
        tags: true,
        entities: true,
        summary: true,
        overallScore: true,
        trendScore: true,
        article: { select: { title: true } },
      },
      orderBy: [{ overallScore: "desc" }, { createdAt: "desc" }],
      take: 500,
    }),
    prisma.trendReport.findMany({
      where: { createdAt: { gte: since } },
      include: {
        trend: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  const results = alertRules.map((rule: AlertRuleWithWatchlist): AlertEvaluationResult => {
    const matchingSignals = recentSignals
      .filter((signal) => matchesWatchlistSignal(rule.watchlist, signal))
      .filter((signal) => {
        if (rule.alertType === "major_event") return signal.overallScore >= 80;
        if (rule.alertType === "momentum_change") return signal.trendScore >= 75;
        return false;
      })
      .map((signal) => ({
        id: signal.id,
        slug: signal.slug,
        title: signal.article?.title || "Untitled signal",
        overallScore: signal.overallScore,
        trendScore: signal.trendScore,
      }));

    const matchingReports =
      rule.alertType === "report_ready"
        ? recentReports
            .filter((report) => reportMatchesWatchlist(rule.watchlist, report))
            .map((report) => ({
              id: report.id,
              trendId: report.trend.id,
              trendName: report.trend.name,
              summary: report.summary,
            }))
        : [];

    return {
      alertRuleId: rule.id,
      alertType: rule.alertType,
      watchlistId: rule.watchlistId,
      keyword: rule.watchlist.keyword,
      signalMatches: matchingSignals,
      reportMatches: matchingReports,
      pendingDeliveryCount: 0,
    };
  });

  const deliveryRows = results.flatMap((result) => {
    const rule = alertRules.find((item) => item.id === result.alertRuleId);
    if (!rule?.watchlist.notifyEmail) return [];

    return [
      ...result.signalMatches.map((signal) => ({
        userId: rule.userId,
        alertRuleId: result.alertRuleId,
        signalId: signal.id,
        channel: "email",
        status: "pending",
      })),
      ...result.reportMatches.map((report) => ({
        userId: rule.userId,
        alertRuleId: result.alertRuleId,
        reportId: report.id,
        channel: "email",
        status: "pending",
      })),
    ];
  });

  if (deliveryRows.length > 0) {
    await prisma.alertDelivery.createMany({
      data: deliveryRows,
      skipDuplicates: true,
    });
  }

  for (const result of results) {
    const signalIds = result.signalMatches.map((signal) => signal.id);
    const reportIds = result.reportMatches.map((report) => report.id);
    if (signalIds.length === 0 && reportIds.length === 0) {
      continue;
    }

    result.pendingDeliveryCount = await prisma.alertDelivery.count({
      where: {
        alertRuleId: result.alertRuleId,
        channel: "email",
        status: "pending",
        OR: [
          signalIds.length > 0 ? { signalId: { in: signalIds } } : undefined,
          reportIds.length > 0 ? { reportId: { in: reportIds } } : undefined,
        ].filter(Boolean) as Prisma.AlertDeliveryWhereInput[],
      },
    });
  }

  return results;
}
