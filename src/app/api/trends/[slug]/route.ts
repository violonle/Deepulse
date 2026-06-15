import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  try {
    const trend = await prisma.trend.findUnique({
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
                createdAt: true,
                article: {
                  select: { title: true },
                },
              },
            },
          },
          orderBy: { signal: { createdAt: "desc" } },
          take: 20,
        },
      },
    });

    if (!trend) {
      return NextResponse.json({ error: "Trend not found" }, { status: 404 });
    }

    const signals = trend.trendSignals.map((ts) => ({
      ...ts.signal,
      title: ts.signal.article?.title,
    }));

    return NextResponse.json({ ...trend, signals });
  } catch (error) {
    console.error("Failed to fetch trend:", error);
    return NextResponse.json({ error: "Failed to fetch trend" }, { status: 500 });
  }
}
