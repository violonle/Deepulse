import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const articles = await prisma.article.findMany({
      where:
        status === "pending" || status === "processed" || status === "failed"
          ? { status }
          : undefined,
      include: {
        source: { select: { name: true } },
        signal: { select: { id: true, status: true, overallScore: true, category: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return NextResponse.json({ articles });
  } catch (error) {
    console.error("Failed:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    await prisma.article.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete article failed:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
