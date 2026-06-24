import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id } = await params;

  try {
    const data = await request.json();

    const updateData: Record<string, unknown> = {};

    // 分类更新
    if (data.category) updateData.category = data.category;
    // 标签更新
    if (data.tags) updateData.tags = data.tags;
    // whyItMatters 更新
    if (data.whyItMatters) updateData.whyItMatters = data.whyItMatters;
    // 状态更新
    if (data.status) {
      updateData.status = data.status;
      updateData.reviewedAt = new Date();
    }

    const signal = await prisma.signal.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ signal });
  } catch (error) {
    console.error("Failed to update signal:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
