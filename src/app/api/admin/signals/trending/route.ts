import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const signals = await prisma.signal.findMany({
      include: {
        article: {
          select: {
            title: true,
            source: { select: { name: true } },
          },
        },
      },
      orderBy: { trendScore: "desc" },
      take: 50,
    });
    return NextResponse.json({ signals });
  } catch (error) {
    console.error("Failed to fetch trending signals:", error);
    return NextResponse.json({ error: "Failed to fetch signals" }, { status: 500 });
  }
}
