import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "errors";

  if (type === "fetches") {
    const logs = await prisma.rssFetchLog.findMany({
      include: { source: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ logs });
  }

  if (type === "ai") {
    const logs = await prisma.aiPipelineLog.findMany({
      include: { article: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ logs });
  }

  const logs = await prisma.errorLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ logs });
}

export async function PATCH(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id, resolved } = await request.json();
  if (!id || typeof resolved !== "boolean") {
    return NextResponse.json({ error: "id and resolved required" }, { status: 400 });
  }

  const log = await prisma.errorLog.update({
    where: { id },
    data: { resolved },
  });
  return NextResponse.json({ log });
}
