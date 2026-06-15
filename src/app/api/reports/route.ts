import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const trendId = searchParams.get("trendId");

  const reports = await prisma.trendReport.findMany({
    where: trendId ? { trendId } : undefined,
    include: {
      trend: {
        select: {
          id: true,
          name: true,
          slug: true,
          momentumScore: true,
          signalCount: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ reports });
}
