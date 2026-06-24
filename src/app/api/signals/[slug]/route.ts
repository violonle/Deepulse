import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  try {
    const signal = await prisma.signal.findFirst({
      where: { slug, status: "published" },
      select: {
        id: true,
        slug: true,
        category: true,
        summary: true,
        whyItMatters: true,
        tags: true,
        entities: true,
        importanceScore: true,
        noveltyScore: true,
        trendScore: true,
        recencyScore: true,
        overallScore: true,
        viewCount: true,
        createdAt: true,
        article: {
          select: {
            title: true,
            url: true,
            publishedAt: true,
            source: { select: { name: true, homepageUrl: true } },
          },
        },
        topicSignals: {
          select: {
            topic: { select: { name: true, slug: true } },
          },
        },
      },
    });

    if (!signal) {
      return NextResponse.json({ error: "Signal not found" }, { status: 404 });
    }

    await prisma.signal.update({
      where: { id: signal.id },
      data: { viewCount: { increment: 1 } },
    });

    const topics = signal.topicSignals.map((ts) => ts.topic);

    return NextResponse.json({ ...signal, topics });
  } catch (error) {
    console.error("Failed to fetch signal:", error);
    return NextResponse.json({ error: "Failed to fetch signal" }, { status: 500 });
  }
}
