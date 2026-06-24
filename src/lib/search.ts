import { prisma } from "@/lib/prisma";
import { redis } from "./redis";
import { SignalCategory, Prisma } from "@prisma/client";

export interface SearchFilters {
  q: string;
  category?: string;
  from?: string;
  to?: string;
  minScore?: number;
  sortBy?: "relevance" | "score" | "date";
  page?: number;
  limit?: number;
}

const validCategories = new Set(Object.values(SignalCategory));

function parseCategory(category?: string) {
  if (!category || !validCategories.has(category as SignalCategory)) return undefined;
  return category as SignalCategory;
}

function parseDate(value?: string) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export async function searchSignals(filters: SearchFilters) {
  const { q, category, from, to, minScore, sortBy = "relevance", page = 1, limit = 20 } = filters;
  const safeCategory = parseCategory(category);
  const safeFrom = parseDate(from);
  const safeTo = parseDate(to);
  const safeMinScore =
    typeof minScore === "number" && Number.isFinite(minScore) ? minScore : undefined;
  const safeLimit = Math.min(Math.max(limit, 1), 50);
  const safePage = Math.max(page, 1);
  const trimmedQuery = q.trim();

  const cacheKey = `search:${JSON.stringify({
    q: trimmedQuery,
    category: safeCategory,
    from: safeFrom?.toISOString(),
    to: safeTo?.toISOString(),
    minScore: safeMinScore,
    sortBy,
    page: safePage,
  })}`;
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const prismaWhere: Prisma.SignalWhereInput = { status: "published" };
  if (trimmedQuery.length > 0) {
    prismaWhere.OR = [
      { summary: { contains: trimmedQuery, mode: "insensitive" } },
      { article: { title: { contains: trimmedQuery, mode: "insensitive" } } },
    ];
  }
  if (safeCategory) prismaWhere.category = safeCategory;
  if (safeMinScore !== undefined) prismaWhere.overallScore = { gte: safeMinScore };
  if (safeFrom || safeTo) {
    prismaWhere.createdAt = {};
    if (safeFrom) prismaWhere.createdAt.gte = safeFrom;
    if (safeTo) prismaWhere.createdAt.lte = safeTo;
  }

  const orderBy =
    sortBy === "date" ? { createdAt: "desc" as const } : { overallScore: "desc" as const };

  const [signals, total] = await Promise.all([
    prisma.signal.findMany({
      where: prismaWhere,
      select: {
        id: true,
        slug: true,
        category: true,
        summary: true,
        overallScore: true,
        tags: true,
        createdAt: true,
        article: {
          select: {
            title: true,
            publishedAt: true,
            source: { select: { name: true } },
          },
        },
      },
      orderBy,
      take: safeLimit,
      skip: (safePage - 1) * safeLimit,
    }),
    prisma.signal.count({ where: prismaWhere }),
  ]);

  const result = { signals, total, page: safePage, limit: safeLimit };
  await redis.setex(cacheKey, 60, JSON.stringify(result));
  return result;
}

export async function getAutocomplete(q: string) {
  if (!q || q.trim().length < 2) return { suggestions: [] };

  const cacheKey = `autocomplete:${q.toLowerCase()}`;
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const topics = await prisma.topic.findMany({
    where: { name: { contains: q, mode: "insensitive" } },
    select: { name: true, slug: true },
    take: 5,
  });

  const trends = await prisma.trend.findMany({
    where: { name: { contains: q, mode: "insensitive" } },
    select: { name: true, slug: true },
    take: 3,
  });

  const suggestions = [
    ...topics.map((t) => ({ type: "topic" as const, name: t.name, slug: t.slug })),
    ...trends.map((t) => ({ type: "trend" as const, name: t.name, slug: t.slug })),
    { type: "query" as const, name: q },
  ];

  await redis.setex(cacheKey, 3600, JSON.stringify({ suggestions }));
  return { suggestions };
}
