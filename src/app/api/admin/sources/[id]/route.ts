import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id } = await params;

  try {
    const data = await request.json();

    const source = await prisma.source.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.rssUrl && { rssUrl: data.rssUrl }),
        ...(data.homepageUrl !== undefined && { homepageUrl: data.homepageUrl }),
        ...(data.country !== undefined && { country: data.country }),
        ...(data.language && { language: data.language }),
        ...(data.active !== undefined && { active: data.active }),
      },
    });

    return NextResponse.json({ source });
  } catch (error) {
    console.error("Failed to update source:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id } = await params;

  try {
    await prisma.source.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete source:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
