import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { trackEvent } from "@/lib/personalization";
import { canAddFollow } from "@/lib/follows";

export async function POST(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const userId = await getUserId();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const topic = await prisma.topic.findUnique({ where: { slug } });
  if (!topic) {
    return NextResponse.json({ error: "Topic not found" }, { status: 404 });
  }
  if (!topic.category) {
    return NextResponse.json({ error: "Topic category required" }, { status: 400 });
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
        entityType: "topic",
        entityId: topic.id,
      },
    },
    update: {},
    create: {
      userId,
      entityType: "topic",
      entityId: topic.id,
    },
  });

  await trackEvent({
    userId,
    eventType: "follow_add",
    category: topic.category,
    metadata: { entityType: "topic", entityId: topic.id },
  });

  await prisma.userInterest.upsert({
    where: { userId_category: { userId, category: topic.category } },
    update: { weight: { increment: 0.2 }, source: "explicit", updatedAt: new Date() },
    create: {
      userId,
      category: topic.category,
      weight: 0.8,
      source: "explicit",
    },
  });

  return NextResponse.json({ success: true, topic: { slug: topic.slug, name: topic.name } });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const userId = await getUserId();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const topic = await prisma.topic.findUnique({ where: { slug } });
  if (!topic) {
    return NextResponse.json({ error: "Topic not found" }, { status: 404 });
  }

  await prisma.userFollow.deleteMany({
    where: {
      userId,
      entityType: "topic",
      entityId: topic.id,
    },
  });

  await trackEvent({
    userId,
    eventType: "follow_remove",
    category: topic.category || undefined,
    metadata: { entityType: "topic", entityId: topic.id },
  });

  return NextResponse.json({ success: true, topic: { slug: topic.slug, name: topic.name } });
}
