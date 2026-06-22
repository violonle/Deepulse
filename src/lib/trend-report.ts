import { prisma } from "@/lib/prisma";
import { getAIClient, getDefaultModel } from "@/lib/ai-provider";
import { TrendReportPeriod } from "@prisma/client";

const REPORT_PROMPT = `You are TechPulse AI, generating a trend intelligence report.

Analyze the provided signals and produce a concise trend report.

Rules:
- Be factual and data-driven
- Reference specific signals
- Identify key companies and technologies
- Assess momentum direction
- Provide forward-looking outlook
- Keep total length under 500 words

Output format (plain text):
TREND SUMMARY: 2-3 sentence overview of the trend
KEY EVENTS: bullet list of 3-5 most important recent events
KEY COMPANIES: list of companies driving this trend
MOMENTUM ASSESSMENT: is this trend accelerating, stable, or declining?
FUTURE OUTLOOK: 2-3 sentences on what to watch
SIGNALS COVERED: number of signals analyzed`;

function buildReportPrompt(
  trendName: string,
  period: TrendReportPeriod,
  signals: Array<{
    title: string;
    summary: string;
    overallScore: number;
    source: string;
    createdAt: Date;
  }>
): string {
  const signalList = signals
    .map(
      (s, i) =>
        `${i + 1}. "${s.title}" (${s.source}, score: ${Math.round(s.overallScore)}, ${s.createdAt.toISOString().split("T")[0]})\n   ${s.summary}`
    )
    .join("\n\n");

  return `Trend: ${trendName}
Period: ${period}
Signals analyzed: ${signals.length}

SIGNALS:
${signalList}

Generate the trend intelligence report based on these signals.`;
}

export interface TrendReportResult {
  trendId: string;
  trendName: string;
  period: TrendReportPeriod;
  summary: string;
  keyEvents: string[];
  keyCompanies: string[];
  trendScore: number;
  signalCount: number;
}

export async function generateTrendReport(
  trendId: string,
  period: TrendReportPeriod
): Promise<TrendReportResult> {
  const trend = await prisma.trend.findUnique({
    where: { id: trendId },
    select: { id: true, name: true },
  });

  if (!trend) throw new Error(`Trend not found: ${trendId}`);

  const periodDays: Record<TrendReportPeriod, number> = {
    seven_days: 7,
    thirty_days: 30,
    ninety_days: 90,
    one_eighty_days: 180,
    daily: 1,
    weekly: 7,
    monthly: 30,
  };

  const since = new Date(Date.now() - periodDays[period] * 24 * 60 * 60 * 1000);

  const trendSignals = await prisma.trendSignal.findMany({
    where: {
      trendId,
      createdAt: { gte: since },
    },
    include: {
      signal: {
        include: {
          article: { select: { title: true, source: { select: { name: true } } } },
        },
      },
    },
    orderBy: { signal: { overallScore: "desc" } },
    take: 20,
  });

  const signals = trendSignals.map((ts) => ({
    title: ts.signal.article.title,
    summary: ts.signal.summary,
    entities: ts.signal.entities,
    overallScore: ts.signal.overallScore,
    source: ts.signal.article.source.name,
    createdAt: ts.signal.createdAt,
  }));

  const keyEvents = signals.slice(0, 5).map((signal) => signal.title);
  const companyCounts = new Map<string, number>();
  signals.forEach((signal) => {
    const entities = signal.entities;
    if (
      entities &&
      typeof entities === "object" &&
      !Array.isArray(entities) &&
      Array.isArray((entities as { companies?: unknown }).companies)
    ) {
      (entities as { companies: unknown[] }).companies.forEach((company) => {
        if (typeof company === "string" && company.trim()) {
          companyCounts.set(company.trim(), (companyCounts.get(company.trim()) || 0) + 1);
        }
      });
    }
  });
  const keyCompanies = [...companyCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([company]) => company);
  const trendScore =
    signals.length > 0
      ? signals.reduce((sum, signal) => sum + signal.overallScore, 0) / signals.length
      : 0;

  let summary: string;

  try {
    const client = await getAIClient();
    const model = await getDefaultModel();

    const userPrompt = buildReportPrompt(trend.name, period, signals);

    const completion = await client.chat.completions.create({
      model: model || "gpt-4o-mini",
      messages: [
        { role: "system", content: REPORT_PROMPT },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 800,
      temperature: 0.3,
    });

    summary = completion.choices[0]?.message?.content || "Report generation failed.";
  } catch {
    summary = [
      `Trend: ${trend.name} (${period})`,
      "",
      `Based on ${signals.length} signals:`,
      "",
      ...signals.slice(0, 5).map((s) => `- ${s.title} (${s.source})`),
      "",
      `Momentum score: ${Math.round(
        (
          await prisma.trend.findUnique({
            where: { id: trendId },
            select: { momentumScore: true },
          })
        )?.momentumScore ?? 0
      )}`,
    ].join("\n");
  }

  const report = await prisma.trendReport.create({
    data: {
      trendId,
      period,
      summary,
      keyEvents,
      keyCompanies,
      trendScore,
      futureOutlook: summary.includes("OUTLOOK:")
        ? summary.split("OUTLOOK:")[1]?.split("\n")[0]?.trim()
        : null,
    },
  });

  return {
    trendId: report.trendId,
    trendName: trend.name,
    period: report.period,
    summary: report.summary,
    keyEvents,
    keyCompanies,
    trendScore,
    signalCount: signals.length,
  };
}

export async function generateAllActiveTrendReports(
  period: TrendReportPeriod = "thirty_days"
): Promise<TrendReportResult[]> {
  const trends = await prisma.trend.findMany({
    where: { isActive: true, signalCount: { gte: 3 } },
    select: { id: true },
  });

  const results: TrendReportResult[] = [];

  for (const trend of trends) {
    try {
      const result = await generateTrendReport(trend.id, period);
      results.push(result);
    } catch (error) {
      console.error(`[TrendReport] Failed for trend ${trend.id}:`, error);
    }
  }

  return results;
}
