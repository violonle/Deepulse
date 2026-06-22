import { prisma } from "@/lib/prisma";
import { getAIClient, getDefaultModel } from "@/lib/ai-provider";

// ============================================================
// Types
// ============================================================

export interface AnalystContext {
  query: string;
  signals: Array<{
    id: string;
    slug: string;
    title: string;
    summary: string;
    overallScore: number;
    source: string;
  }>;
  trends: Array<{
    id: string;
    slug: string;
    name: string;
    momentumScore: number;
    signalCount: number;
  }>;
  reports: Array<{
    id: string;
    trendName: string;
    summary: string;
    period: string;
  }>;
}

export interface AnalystCitation {
  signals: Array<{ id: string; slug: string; title: string; source: string; score: number }>;
  trends: Array<{ id: string; slug: string; name: string; momentumScore: number }>;
  reports: Array<{ id: string; trend: string; period: string }>;
}

export interface AnalystResult {
  answer: string;
  citations: AnalystCitation;
}

// ============================================================
// Prompt
// ============================================================

const ANALYST_PROMPT = `You are TechPulse AI Analyst. Analyze the provided signals, trends, and reports to answer the user's question.

Rules:
- Be concise and factual
- Reference specific signals by title
- Identify key trends and their momentum
- Provide actionable insights
- Structure your response with clear sections
- If data is insufficient, say so honestly

Output format (plain text, no markdown):
SUMMARY: 2-3 sentence overview
KEY FINDINGS: bullet list of 3-5 findings
TREND ANALYSIS: what trends are relevant and why
OUTLOOK: 1-2 sentences on what to watch
RECOMMENDED ACTIONS: 2-3 specific next steps`;

// ============================================================
// Context Gathering
// ============================================================

function extractTerms(query: string): string[] {
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term.length > 2)
    .slice(0, 6);
}

/**
 * Gather signals, trends, and reports relevant to the user's query.
 * Preserves the existing query and data shape.
 */
export async function gatherAnalystContext(query: string): Promise<AnalystContext> {
  const terms = extractTerms(query);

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

  return {
    query,
    signals: signals.map((s) => ({
      id: s.id,
      slug: s.slug,
      title: s.article.title,
      summary: s.summary,
      overallScore: s.overallScore,
      source: s.article.source.name,
    })),
    trends: trends.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      momentumScore: t.momentumScore,
      signalCount: t.signalCount,
    })),
    reports: reports.map((r) => ({
      id: r.id,
      trendName: r.trend.name,
      summary: r.summary,
      period: r.period,
    })),
  };
}

// ============================================================
// Prompt Builder
// ============================================================

function buildAnalystPrompt(ctx: AnalystContext): string {
  const signalSection =
    ctx.signals.length > 0
      ? ctx.signals
          .map(
            (s, i) =>
              `${i + 1}. "${s.title}" (${s.source}, score: ${Math.round(s.overallScore)})\n   ${s.summary}`
          )
          .join("\n\n")
      : "No matching signals found.";

  const trendSection =
    ctx.trends.length > 0
      ? ctx.trends
          .map(
            (t) => `- ${t.name}: momentum ${Math.round(t.momentumScore)}, ${t.signalCount} signals`
          )
          .join("\n")
      : "No matching trends found.";

  const reportSection =
    ctx.reports.length > 0
      ? ctx.reports.map((r) => `- ${r.trendName} (${r.period}): ${r.summary}`).join("\n")
      : "No matching reports found.";

  return `User question: ${ctx.query}

RELEVANT SIGNALS:
${signalSection}

RELEVANT TRENDS:
${trendSection}

RELEVANT REPORTS:
${reportSection}

Based on the above data, provide your analysis.`;
}

// ============================================================
// Answer Generation
// ============================================================

/**
 * Attempt AI-powered analysis via configured provider.
 * Falls back to deterministic answer on any failure or missing provider.
 */
export async function generateAnalysis(ctx: AnalystContext): Promise<string> {
  try {
    const client = await getAIClient();
    const model = await getDefaultModel();

    const prompt = buildAnalystPrompt(ctx);

    const completion = await client.chat.completions.create({
      model: model || "gpt-4o-mini",
      messages: [
        { role: "system", content: ANALYST_PROMPT },
        { role: "user", content: prompt },
      ],
      max_tokens: 1000,
      temperature: 0.3,
    });

    return completion.choices[0]?.message?.content || buildFallbackAnswer(ctx);
  } catch {
    return buildFallbackAnswer(ctx);
  }
}

/**
 * Deterministic fallback when AI provider is unavailable.
 */
export function buildFallbackAnswer(ctx: AnalystContext): string {
  const parts: string[] = [
    `Question: ${ctx.query}`,
    "",
    ctx.signals.length > 0
      ? `Current read: ${ctx.signals
          .slice(0, 3)
          .map((s) => s.title)
          .join(" / ")}.`
      : "Current read: no direct signal match was found.",
    ctx.trends.length > 0
      ? `Trend pressure: ${ctx.trends.map((t) => `${t.name} (${Math.round(t.momentumScore)})`).join(", ")}.`
      : "Trend pressure: no matching active trend is currently indexed.",
    "",
    "AI analysis unavailable. Review the cited signals manually.",
  ];

  return parts.join("\n");
}

/**
 * Build citations object from gathered context.
 */
export function buildCitations(ctx: AnalystContext): AnalystCitation {
  return {
    signals: ctx.signals.map((s) => ({
      id: s.id,
      slug: s.slug,
      title: s.title,
      source: s.source,
      score: s.overallScore,
    })),
    trends: ctx.trends.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      momentumScore: t.momentumScore,
    })),
    reports: ctx.reports.map((r) => ({
      id: r.id,
      trend: r.trendName,
      period: r.period,
    })),
  };
}
