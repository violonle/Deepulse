import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id } = await params;

  try {
    const data = await request.json();

    const signal = await prisma.signal.update({
      where: { id },
      data: {
        ...(data.category && { category: data.category }),
        ...(data.tags && { tags: data.tags }),
        ...(data.whyItMatters && { whyItMatters: data.whyItMatters }),
      },
    });

    return NextResponse.json({ signal });
  } catch (error) {
    console.error("Failed to update signal:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
