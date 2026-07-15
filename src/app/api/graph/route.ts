import { NextRequest, NextResponse } from "next/server";
import { EntityType, SignalCategory } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const ENTITY_TYPES = new Set<EntityType>(["company", "product", "technology", "person", "event"]);
const SIGNAL_CATEGORIES = new Set<SignalCategory>([
  "ai",
  "ev",
  "energy",
  "climate_tech",
  "robotics",
  "semiconductors",
  "space",
]);

export async function GET(request: NextRequest) {
  const rawType = request.nextUrl.searchParams.get("type");
  const rawCategory = request.nextUrl.searchParams.get("category");
  const type = rawType && ENTITY_TYPES.has(rawType as EntityType) ? (rawType as EntityType) : null;
  const category =
    rawCategory && SIGNAL_CATEGORIES.has(rawCategory as SignalCategory)
      ? (rawCategory as SignalCategory)
      : null;
  const rawLimit = request.nextUrl.searchParams.get("limit") || "100";
  const limit =
    rawLimit === "all" ? undefined : Math.min(Math.max(Number(rawLimit) || 100, 1), 300);

  try {
    const relations = await prisma.entityRelation.findMany({
      where: {
        sourceArticleId: { not: null },
        ...(category ? { sourceArticle: { signal: { category } } } : {}),
        ...(type ? { OR: [{ fromEntity: { type } }, { toEntity: { type } }] } : {}),
      },
      include: {
        fromEntity: {
          include: {
            _count: {
              select: { outgoingRelations: true, incomingRelations: true, mentions: true },
            },
          },
        },
        toEntity: {
          include: {
            _count: {
              select: { outgoingRelations: true, incomingRelations: true, mentions: true },
            },
          },
        },
      },
      orderBy: [{ confidence: "desc" }, { createdAt: "desc" }],
      take: limit ? limit * 4 : undefined,
    });

    const entityMap = new Map<string, (typeof relations)[number]["fromEntity"]>();
    for (const relation of relations) {
      entityMap.set(relation.fromEntityId, relation.fromEntity);
      entityMap.set(relation.toEntityId, relation.toEntity);
    }

    return NextResponse.json({
      entities: Array.from(entityMap.values()),
      relations: relations.map((relation) => ({
        fromEntityId: relation.fromEntityId,
        toEntityId: relation.toEntityId,
        relationType: relation.relationType,
        confidence: relation.confidence,
      })),
    });
  } catch (error) {
    console.error("[News Graph] Failed to load graph:", error);
    return NextResponse.json({ error: "Unable to load the news graph" }, { status: 500 });
  }
}
