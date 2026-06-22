import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasAccess } from "@/lib/plan-gate";
import { trackEvent } from "@/lib/personalization";
import { gatherAnalystContext, generateAnalysis, buildCitations } from "@/lib/analyst";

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

  // Gather context and generate analysis
  const ctx = await gatherAnalystContext(normalizedQuery);
  const [answer] = await Promise.all([generateAnalysis(ctx)]);

  const citations = buildCitations(ctx);

  // Persist query history
  await prisma.analystQuery.create({
    data: {
      userId,
      query: normalizedQuery.slice(0, 2000),
      answer: answer.slice(0, 12000),
      citations: citations as any,
    },
  });

  await trackEvent({
    userId,
    eventType: "analyst_query",
    searchQuery: normalizedQuery,
    metadata: {
      signalIds: ctx.signals.map((s) => s.id),
      trendIds: ctx.trends.map((t) => t.id),
      reportIds: ctx.reports.map((r) => r.id),
    },
  });

  return NextResponse.json({ answer, citations });
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { plan: true } });
  if (!hasAccess(user?.plan ?? "free", "premium")) {
    return NextResponse.json({ error: "Premium required" }, { status: 403 });
  }

  const history = await prisma.analystQuery.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return NextResponse.json({ history });
}
