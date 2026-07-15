import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const limit = Math.min(
    Math.max(Number(request.nextUrl.searchParams.get("limit") || "20") || 20, 1),
    100
  );
  const threads = await prisma.newsThread.findMany({
    include: {
      threadSignals: {
        include: {
          signal: {
            select: {
              id: true,
              slug: true,
              summary: true,
              overallScore: true,
              article: {
                select: { title: true, publishedAt: true, source: { select: { name: true } } },
              },
            },
          },
        },
        orderBy: { orderIndex: "asc" },
        take: 3,
      },
      _count: { select: { threadSignals: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: limit,
  });
  return NextResponse.json({ threads });
}
