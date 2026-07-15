import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;
  const threads = await prisma.newsThread.findMany({
    include: {
      threadSignals: {
        include: { signal: { select: { slug: true, article: { select: { title: true } } } } },
        orderBy: { orderIndex: "asc" },
      },
      _count: { select: { threadSignals: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ threads });
}
