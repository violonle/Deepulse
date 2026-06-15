import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const ads = await prisma.advertisement.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ ads });
  } catch (error) {
    console.error("Failed to fetch ads:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const data = await request.json();

    const ad = await prisma.advertisement.create({
      data: {
        slot: data.slot,
        type: data.type,
        title: data.title,
        imageUrl: data.imageUrl || null,
        htmlContent: data.htmlContent || null,
        targetUrl: data.targetUrl || null,
        sponsorName: data.sponsorName || null,
        status: data.status || "draft",
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
      },
    });

    return NextResponse.json({ ad });
  } catch (error) {
    console.error("Failed to create ad:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
