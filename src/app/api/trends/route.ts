import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const trends = await prisma.trend.findMany({
      where: { isActive: true },
      orderBy: [{ momentumScore: "desc" }, { signalCount: "desc" }],
      take: 20,
    });

    return NextResponse.json({ trends, total: trends.length });
  } catch (error) {
    console.error("Failed to fetch trends:", error);
    return NextResponse.json({ error: "Failed to fetch trends" }, { status: 500 });
  }
}
