import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  try {
    const topic = await prisma.topic.findUnique({
      where: { slug },
      include: {
        topicSignals: {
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

    if (!topic) {
      return NextResponse.json({ error: "Topic not found" }, { status: 404 });
    }

    const signals = topic.topicSignals.map((ts) => ({
      ...ts.signal,
      title: ts.signal.article?.title,
    }));

    return NextResponse.json({ ...topic, signals });
  } catch (error) {
    console.error("Failed to fetch topic:", error);
    return NextResponse.json({ error: "Failed to fetch topic" }, { status: 500 });
  }
}
