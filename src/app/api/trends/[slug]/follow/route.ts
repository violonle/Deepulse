import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAddFollow } from "@/lib/follows";
import { trackEvent } from "@/lib/personalization";

export async function POST(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const userId = await getUserId();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const trend = await prisma.trend.findUnique({ where: { slug } });
  if (!trend) {
    return NextResponse.json({ error: "Trend not found" }, { status: 404 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { plan: true } });
  const permission = await canAddFollow(userId, user?.plan ?? "free");
  if (!permission.allowed) {
    return NextResponse.json(
      { error: "Free follow limit reached", limit: permission.limit, count: permission.count },
      { status: 403 }
    );
  }

  await prisma.userFollow.upsert({
    where: {
      userId_entityType_entityId: {
        userId,
        entityType: "trend",
        entityId: trend.id,
      },
    },
    update: {},
    create: {
      userId,
      entityType: "trend",
      entityId: trend.id,
    },
  });

  await trackEvent({
    userId,
    eventType: "follow_add",
    category: trend.category || undefined,
    metadata: { entityType: "trend", entityId: trend.id },
  });

  return NextResponse.json({ success: true, trend: { slug: trend.slug, name: trend.name } });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const userId = await getUserId();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const trend = await prisma.trend.findUnique({ where: { slug } });
  if (!trend) {
    return NextResponse.json({ error: "Trend not found" }, { status: 404 });
  }

  await prisma.userFollow.deleteMany({
    where: {
      userId,
      entityType: "trend",
      entityId: trend.id,
    },
  });

  await trackEvent({
    userId,
    eventType: "follow_remove",
    category: trend.category || undefined,
    metadata: { entityType: "trend", entityId: trend.id },
  });

  return NextResponse.json({ success: true, trend: { slug: trend.slug, name: trend.name } });
}
