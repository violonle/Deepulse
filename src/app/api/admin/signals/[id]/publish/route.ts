import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";
import { invalidateFeedCaches } from "@/lib/ranking";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id } = await params;

  try {
    const signal = await prisma.signal.update({
      where: { id },
      data: {
        status: "published",
        reviewedAt: new Date(),
      },
    });
    await invalidateFeedCaches();

    return NextResponse.json({ signal });
  } catch (error) {
    console.error("Failed to publish signal:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
