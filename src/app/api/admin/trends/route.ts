import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const trends = await prisma.trend.findMany({
      orderBy: { momentumScore: "desc" },
      take: 100,
    });
    return NextResponse.json({ trends });
  } catch (error) {
    console.error("Failed to fetch trends:", error);
    return NextResponse.json({ error: "Failed to fetch trends" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { trendId, isActive, name, description, category } = await request.json();

    if (!trendId) {
      return NextResponse.json({ error: "Missing trend id" }, { status: 400 });
    }

    const trend = await prisma.trend.update({
      where: { id: trendId },
      data: {
        ...(isActive !== undefined && { isActive }),
        ...(typeof name === "string" && { name }),
        ...(description !== undefined && { description }),
        ...(category !== undefined && { category: category || null }),
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ trend });
  } catch (error) {
    console.error("Failed to update trend:", error);
    return NextResponse.json({ error: "Failed to update trend" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing trend id" }, { status: 400 });
    }

    await prisma.trend.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete trend:", error);
    return NextResponse.json({ error: "Failed to delete trend" }, { status: 500 });
  }
}
