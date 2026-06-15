import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id } = await params;

  try {
    const ad = await prisma.advertisement.findUnique({
      where: { id },
      include: {
        adImpressions: {
          select: { clicked: true, createdAt: true },
        },
      },
    });

    if (!ad) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const impressions = ad.adImpressions.length;
    const clicks = ad.adImpressions.filter((i) => i.clicked).length;
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;

    return NextResponse.json({
      ...ad,
      impressions,
      clicks,
      ctr: Math.round(ctr * 100) / 100,
    });
  } catch (error) {
    console.error("Failed to fetch ad:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id } = await params;

  try {
    const data = await request.json();

    const ad = await prisma.advertisement.update({
      where: { id },
      data: {
        ...(data.slot && { slot: data.slot }),
        ...(data.type && { type: data.type }),
        ...(data.title && { title: data.title }),
        ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
        ...(data.htmlContent !== undefined && { htmlContent: data.htmlContent }),
        ...(data.targetUrl !== undefined && { targetUrl: data.targetUrl }),
        ...(data.sponsorName !== undefined && { sponsorName: data.sponsorName }),
        ...(data.status && { status: data.status }),
        ...(data.startDate && { startDate: new Date(data.startDate) }),
        ...(data.endDate && { endDate: new Date(data.endDate) }),
      },
    });

    return NextResponse.json({ ad });
  } catch (error) {
    console.error("Failed to update ad:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id } = await params;

  try {
    await prisma.advertisement.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete ad:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
