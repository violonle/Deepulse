import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { trackEvent } from "@/lib/personalization";

export async function GET() {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId },
    include: {
      signal: {
        select: {
          id: true,
          slug: true,
          category: true,
          summary: true,
          overallScore: true,
          tags: true,
          article: {
            select: {
              title: true,
              publishedAt: true,
              source: { select: { name: true } },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ bookmarks, total: bookmarks.length });
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { signalId } = await request.json();
  if (!signalId || typeof signalId !== "string") {
    return NextResponse.json({ error: "signalId required" }, { status: 400 });
  }

  const signal = await prisma.signal.findUnique({
    where: { id: signalId },
    select: { id: true, category: true },
  });
  if (!signal) {
    return NextResponse.json({ error: "Signal not found" }, { status: 404 });
  }

  const bookmark = await prisma.bookmark.upsert({
    where: { userId_signalId: { userId, signalId } },
    update: {},
    create: { userId, signalId },
  });

  await trackEvent({
    userId,
    eventType: "bookmark_add",
    signalId,
    category: signal.category,
  });

  return NextResponse.json({ bookmark });
}
