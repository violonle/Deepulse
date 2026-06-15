import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const topics = await prisma.topic.findMany({
      orderBy: { signalCount: "desc" },
      take: 100,
    });
    return NextResponse.json({ topics });
  } catch (error) {
    console.error("Failed to fetch topics:", error);
    return NextResponse.json({ error: "Failed to fetch topics" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { topicId, isTrending, name, description, category, logoUrl } = await request.json();

    if (!topicId) {
      return NextResponse.json({ error: "Missing topic id" }, { status: 400 });
    }

    const topic = await prisma.topic.update({
      where: { id: topicId },
      data: {
        ...(isTrending !== undefined && { isTrending }),
        ...(typeof name === "string" && { name }),
        ...(description !== undefined && { description }),
        ...(category !== undefined && { category: category || null }),
        ...(logoUrl !== undefined && { logoUrl }),
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ topic });
  } catch (error) {
    console.error("Failed to update topic:", error);
    return NextResponse.json({ error: "Failed to update topic" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing topic id" }, { status: 400 });
    }

    await prisma.topic.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete topic:", error);
    return NextResponse.json({ error: "Failed to delete topic" }, { status: 500 });
  }
}
