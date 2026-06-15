import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id } = await params;

  try {
    await prisma.article.update({
      where: { id },
      data: { status: "pending", errorMessage: null },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Retry failed:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
