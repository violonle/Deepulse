import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { searchParams } = new URL(request.url);
  const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "50", 10), 1), 100);
  const q = searchParams.get("q")?.trim();

  const where = q
    ? {
        OR: [
          { query: { contains: q, mode: "insensitive" as const } },
          { answer: { contains: q, mode: "insensitive" as const } },
          { user: { email: { contains: q, mode: "insensitive" as const } } },
        ],
      }
    : {};

  const [queries, total] = await Promise.all([
    prisma.analystQuery.findMany({
      where,
      include: { user: { select: { email: true, plan: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.analystQuery.count({ where }),
  ]);

  return NextResponse.json({
    queries,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}
