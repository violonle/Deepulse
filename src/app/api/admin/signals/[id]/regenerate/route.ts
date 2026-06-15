import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id } = await params;

  try {
    const signal = await prisma.signal.findUnique({ where: { id } });
    if (!signal) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await prisma.article.update({
      where: { id: signal.articleId },
      data: { status: "pending" },
    });

    await prisma.signal.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Regenerate failed:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
