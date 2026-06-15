import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const sources = await prisma.source.findMany({
      include: { _count: { select: { articles: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ sources });
  } catch (error) {
    console.error("Failed to fetch sources:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { name, rssUrl, homepageUrl, country, language } = await request.json();

    if (!name || !rssUrl) {
      return NextResponse.json({ error: "name and rssUrl required" }, { status: 400 });
    }

    const source = await prisma.source.create({
      data: {
        name,
        rssUrl,
        homepageUrl: homepageUrl || "",
        country: country || null,
        language: language || "en",
      },
    });

    return NextResponse.json({ source });
  } catch (error) {
    console.error("Failed to create source:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
