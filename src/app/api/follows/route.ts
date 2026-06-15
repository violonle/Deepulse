import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAddFollow, isFollowEntityType, normalizeEntityId } from "@/lib/follows";
import { trackEvent } from "@/lib/personalization";

async function resolveEntity(entityType: "company" | "topic" | "trend", entityId: string) {
  if (entityType === "company") {
    return entityId;
  }

  if (entityType === "topic") {
    const topic = await prisma.topic.findFirst({
      where: { OR: [{ id: entityId }, { slug: entityId }] },
      select: { id: true },
    });
    return topic?.id ?? null;
  }

  const trend = await prisma.trend.findFirst({
    where: { OR: [{ id: entityId }, { slug: entityId }] },
    select: { id: true },
  });
  return trend?.id ?? null;
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const follows = await prisma.userFollow.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ follows, total: follows.length });
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { entityType, entityId } = await request.json();
  if (!isFollowEntityType(entityType) || typeof entityId !== "string") {
    return NextResponse.json({ error: "entityType and entityId required" }, { status: 400 });
  }

  const normalizedEntityId = normalizeEntityId(entityId);
  if (!normalizedEntityId) {
    return NextResponse.json({ error: "entityId required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { plan: true } });
  const permission = await canAddFollow(userId, user?.plan ?? "free");
  if (!permission.allowed) {
    return NextResponse.json(
      { error: "Free follow limit reached", limit: permission.limit, count: permission.count },
      { status: 403 }
    );
  }

  const resolvedEntityId = await resolveEntity(entityType, normalizedEntityId);
  if (!resolvedEntityId) {
    return NextResponse.json({ error: "Follow target not found" }, { status: 404 });
  }

  const follow = await prisma.userFollow.upsert({
    where: {
      userId_entityType_entityId: {
        userId,
        entityType,
        entityId: resolvedEntityId,
      },
    },
    update: {},
    create: {
      userId,
      entityType,
      entityId: resolvedEntityId,
    },
  });

  await trackEvent({
    userId,
    eventType: "follow_add",
    metadata: { entityType, entityId: resolvedEntityId },
  });

  return NextResponse.json({ follow });
}

export async function DELETE(request: Request) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const entityType = searchParams.get("entityType");
  const entityId = searchParams.get("entityId");

  if (!isFollowEntityType(entityType) || !entityId) {
    return NextResponse.json({ error: "entityType and entityId required" }, { status: 400 });
  }

  const resolvedEntityId = await resolveEntity(entityType, normalizeEntityId(entityId));
  if (!resolvedEntityId) {
    return NextResponse.json({ error: "Follow target not found" }, { status: 404 });
  }

  await prisma.userFollow.deleteMany({
    where: {
      userId,
      entityType,
      entityId: resolvedEntityId,
    },
  });

  await trackEvent({
    userId,
    eventType: "follow_remove",
    metadata: { entityType, entityId: resolvedEntityId },
  });

  return NextResponse.json({ success: true });
}
