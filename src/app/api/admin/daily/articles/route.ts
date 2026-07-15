import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET(request: NextRequest) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;
  const search = request.nextUrl.searchParams.get("search")?.trim();
  const signals = await prisma.signal.findMany({
    where: {
      status: "published",
      ...(search ? { article: { title: { contains: search, mode: "insensitive" } } } : {}),
    },
    select: {
      id: true,
      summary: true,
      article: { select: { id: true, title: true, url: true, source: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json({
    articles: signals.map((signal) => ({ ...signal.article, summary: signal.summary })),
  });
}
