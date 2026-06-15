import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const reports = await prisma.trendReport.findMany({
    include: {
      trend: { select: { name: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ reports });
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
