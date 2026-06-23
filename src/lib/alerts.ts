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

export type AlertDeliveryResult = {
  deliveryId: string;
  status: "sent" | "failed" | "skipped";
  message?: string;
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

function textMatchesAny(text: string, terms: string[]) {
  const normalized = text.toLowerCase();
  return terms.some((term) => normalized.includes(term));
}

function signalMatchesAlertType(
  rule: AlertRule,
  signal: {
    overallScore: number;
    trendScore: number;
    tags: Prisma.JsonValue;
    summary?: string | null;
    article?: { title?: string | null } | null;
  }
) {
  const tags = jsonStringArray(signal.tags).join(" ");
  const text = `${signal.article?.title || ""} ${signal.summary || ""} ${tags}`;

  if (rule.alertType === "major_event") return signal.overallScore >= 80;
  if (rule.alertType === "momentum_change" || rule.alertType === "trend_spike") {
    return signal.trendScore >= 75;
  }
  if (rule.alertType === "funding") {
    return textMatchesAny(text, ["funding", "fundraise", "raised", "series ", "investment"]);
  }
  if (rule.alertType === "partnership") {
    return textMatchesAny(text, ["partner", "partnership", "alliance", "collaboration"]);
  }
  if (rule.alertType === "product_launch") {
    return textMatchesAny(text, ["launch", "released", "introduces", "unveils", "rollout"]);
  }
  if (rule.alertType === "regulation") {
    return textMatchesAny(text, ["regulation", "regulator", "policy", "compliance", "law"]);
  }
  if (rule.alertType === "acquisition") {
    return textMatchesAny(text, ["acquire", "acquisition", "merger", "buyout"]);
  }

  return false;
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
      .filter((signal) => signalMatchesAlertType(rule, signal))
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

function buildAlertSubject(delivery: {
  alertRule: AlertRule & { watchlist: Watchlist };
  signal?: { article?: { title?: string | null } | null } | null;
  report?: { trend?: { name?: string | null } | null } | null;
}) {
  const watchTarget = delivery.alertRule.watchlist.keyword;
  const alertType = String(delivery.alertRule.alertType).replaceAll("_", " ");
  if (delivery.signal) {
    return `TechPulse alert: ${alertType} for ${watchTarget}`;
  }
  if (delivery.report) {
    return `TechPulse report ready: ${delivery.report.trend?.name || watchTarget}`;
  }
  return `TechPulse alert: ${watchTarget}`;
}

function buildAlertHtml(delivery: {
  alertRule: AlertRule & { watchlist: Watchlist };
  signal?: {
    slug: string;
    summary: string;
    overallScore: number;
    trendScore: number;
    article?: { title?: string | null; source?: { name?: string | null } | null } | null;
  } | null;
  report?: {
    summary: string;
    futureOutlook?: string | null;
    trend?: { name?: string | null; slug?: string | null } | null;
  } | null;
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const watchlist = delivery.alertRule.watchlist;
  const alertType = String(delivery.alertRule.alertType).replaceAll("_", " ");

  if (delivery.signal) {
    const title = delivery.signal.article?.title || "Matched signal";
    return `
      <h2>TechPulse Alert</h2>
      <p><strong>${alertType}</strong> matched your ${watchlist.type} watchlist: <strong>${watchlist.keyword}</strong>.</p>
      <h3>${title}</h3>
      <p>${delivery.signal.summary}</p>
      <p>Overall score: ${Math.round(delivery.signal.overallScore)} · Trend score: ${Math.round(delivery.signal.trendScore)}</p>
      <p><a href="${appUrl}/news/${delivery.signal.slug}">Open signal</a></p>
    `;
  }

  if (delivery.report) {
    return `
      <h2>TechPulse Report Ready</h2>
      <p>A trend report matched your ${watchlist.type} watchlist: <strong>${watchlist.keyword}</strong>.</p>
      <h3>${delivery.report.trend?.name || "Trend report"}</h3>
      <p>${delivery.report.summary}</p>
      ${delivery.report.futureOutlook ? `<p><strong>Outlook:</strong> ${delivery.report.futureOutlook}</p>` : ""}
      <p><a href="${appUrl}/trends/${delivery.report.trend?.slug || ""}">Open trend</a></p>
    `;
  }

  return `<p>TechPulse alert matched ${watchlist.keyword}.</p>`;
}

async function sendAlertWebhook(payload: {
  to: string;
  subject: string;
  html: string;
  deliveryId: string;
}) {
  const webhookUrl = process.env.ALERT_DELIVERY_WEBHOOK_URL;
  if (!webhookUrl) {
    throw new Error("ALERT_DELIVERY_WEBHOOK_URL is not configured");
  }

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Alert webhook failed: ${res.status} ${body.slice(0, 300)}`);
  }
}

export async function deliverPendingAlertDeliveries(options?: { limit?: number }) {
  const limit = Math.min(options?.limit ?? 25, 100);
  const deliveries = await prisma.alertDelivery.findMany({
    where: { status: "pending", channel: "email" },
    include: {
      user: { select: { email: true } },
      alertRule: { include: { watchlist: true } },
      signal: {
        include: {
          article: { select: { title: true, source: { select: { name: true } } } },
        },
      },
      report: { include: { trend: { select: { name: true, slug: true } } } },
    },
    orderBy: { createdAt: "asc" },
    take: limit,
  });

  const results: AlertDeliveryResult[] = [];
  if (!process.env.ALERT_DELIVERY_WEBHOOK_URL) {
    return deliveries.map((delivery) => ({
      deliveryId: delivery.id,
      status: "skipped",
      message: "ALERT_DELIVERY_WEBHOOK_URL is not configured",
    }));
  }

  for (const delivery of deliveries) {
    try {
      if (!delivery.user.email) {
        throw new Error("User email is missing");
      }

      await sendAlertWebhook({
        to: delivery.user.email,
        subject: buildAlertSubject(delivery),
        html: buildAlertHtml(delivery),
        deliveryId: delivery.id,
      });

      await prisma.alertDelivery.update({
        where: { id: delivery.id },
        data: { status: "sent", sentAt: new Date(), errorMessage: null },
      });
      results.push({ deliveryId: delivery.id, status: "sent" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown alert delivery error";
      await prisma.alertDelivery.update({
        where: { id: delivery.id },
        data: { status: "failed", errorMessage: message },
      });
      results.push({ deliveryId: delivery.id, status: "failed", message });
    }
  }

  return results;
}
