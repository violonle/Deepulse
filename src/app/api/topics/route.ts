import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const trending = searchParams.get("trending") === "true";

  try {
    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (trending) where.isTrending = true;

    const topics = await prisma.topic.findMany({
      where,
      orderBy: [{ signalCount: "desc" }],
      take: 50,
    });

    return NextResponse.json({ topics, total: topics.length });
  } catch (error) {
    console.error("Failed to fetch topics:", error);
    return NextResponse.json({ error: "Failed to fetch topics" }, { status: 500 });
  }
}
