import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";
import { TrendReportPeriod } from "@prisma/client";

const periods = new Set<TrendReportPeriod>([
  "seven_days",
  "thirty_days",
  "ninety_days",
  "one_eighty_days",
]);

export async function GET(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { searchParams } = new URL(request.url);
  const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "50", 10), 1), 100);
  const period = searchParams.get("period");
  const trendId = searchParams.get("trendId");

  const where = {
    ...(period && periods.has(period as TrendReportPeriod)
      ? { period: period as TrendReportPeriod }
      : {}),
    ...(trendId ? { trendId } : {}),
  };

  const [reports, total, trends] = await Promise.all([
    prisma.trendReport.findMany({
      where,
      include: {
        trend: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.trendReport.count({ where }),
    prisma.trend.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
      take: 200,
    }),
  ]);

  return NextResponse.json({
    reports,
    trends,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

export async function PATCH(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id, summary, futureOutlook, period } = await request.json();
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  const report = await prisma.trendReport.update({
    where: { id },
    data: {
      ...(typeof summary === "string" ? { summary } : {}),
      ...(typeof futureOutlook === "string" ? { futureOutlook } : {}),
      ...(typeof period === "string" ? { period: period as never } : {}),
    },
  });

  return NextResponse.json({ report });
}

export async function DELETE(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  await prisma.trendReport.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
