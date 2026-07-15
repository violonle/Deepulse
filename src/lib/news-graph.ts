import type { EntityType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type EntitySeed = {
  name: string;
  type: EntityType;
};

type StructuredEntities = {
  companies?: unknown;
  people?: unknown;
  technologies?: unknown;
};

const MAX_ENTITIES_PER_SIGNAL = 12;

function cleanNames(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().replace(/\s+/g, " "))
    .filter((item) => item.length > 1 && item.length <= 120);
}

export function extractEntitySeeds(value: unknown): EntitySeed[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];

  const entities = value as StructuredEntities;
  const seeds: EntitySeed[] = [
    ...cleanNames(entities.companies).map((name) => ({ name, type: "company" as const })),
    ...cleanNames(entities.people).map((name) => ({ name, type: "person" as const })),
    ...cleanNames(entities.technologies).map((name) => ({ name, type: "technology" as const })),
  ];

  const seen = new Set<string>();
  return seeds
    .filter((seed) => {
      const key = `${seed.type}:${seed.name.toLocaleLowerCase("en")}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MAX_ENTITIES_PER_SIGNAL);
}

export function buildCooccurrencePairs<T extends { id: string }>(entities: T[]): [T, T][] {
  const pairs: [T, T][] = [];
  for (let left = 0; left < entities.length; left += 1) {
    for (let right = left + 1; right < entities.length; right += 1) {
      const pair = [entities[left], entities[right]].sort((a, b) => a.id.localeCompare(b.id)) as [
        T,
        T,
      ];
      pairs.push(pair);
    }
  }
  return pairs;
}

export async function syncArticleEntities(input: {
  articleId: string;
  summary?: string | null;
  entities: unknown;
}) {
  const seeds = extractEntitySeeds(input.entities);
  const storedEntities = [];

  for (const seed of seeds) {
    const entity = await prisma.entity.upsert({
      where: { name_type: { name: seed.name, type: seed.type } },
      update: { updatedAt: new Date() },
      create: seed,
    });
    storedEntities.push(entity);

    await prisma.entityMention.upsert({
      where: { entityId_articleId: { entityId: entity.id, articleId: input.articleId } },
      update: { context: input.summary?.slice(0, 500) || null },
      create: {
        entityId: entity.id,
        articleId: input.articleId,
        context: input.summary?.slice(0, 500) || null,
      },
    });
  }

  for (const [fromEntity, toEntity] of buildCooccurrencePairs(storedEntities)) {
    await prisma.entityRelation.upsert({
      where: {
        fromEntityId_toEntityId_relationType: {
          fromEntityId: fromEntity.id,
          toEntityId: toEntity.id,
          relationType: "co_occurs_with",
        },
      },
      update: { confidence: { increment: 0.05 } },
      create: {
        fromEntityId: fromEntity.id,
        toEntityId: toEntity.id,
        relationType: "co_occurs_with",
        sourceArticleId: input.articleId,
        confidence: 0.65,
      },
    });
  }

  return {
    entityCount: storedEntities.length,
    relationCount: buildCooccurrencePairs(storedEntities).length,
  };
}

export async function syncExistingSignalEntities(limit = 100) {
  const signals = await prisma.signal.findMany({
    where: { status: "published" },
    select: { articleId: true, summary: true, entities: true },
    orderBy: { createdAt: "desc" },
    take: Math.min(Math.max(limit, 1), 500),
  });

  let entityMentions = 0;
  let relations = 0;

  for (const signal of signals) {
    const result = await syncArticleEntities({
      articleId: signal.articleId,
      summary: signal.summary,
      entities: signal.entities,
    });
    entityMentions += result.entityCount;
    relations += result.relationCount;
  }

  return { processed: signals.length, entityMentions, relations };
}
