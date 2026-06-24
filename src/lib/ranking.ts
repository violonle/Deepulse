import { prisma } from "@/lib/prisma";
import { redis } from "./redis";

export function calculateRecencyScore(publishedAt: Date): number {
  const hoursSincePublish = (Date.now() - publishedAt.getTime()) / (1000 * 60 * 60);

  if (hoursSincePublish <= 24) return 100;
  if (hoursSincePublish <= 72) return 100 - ((hoursSincePublish - 24) / 48) * 30;
  if (hoursSincePublish <= 168) return 70 - ((hoursSincePublish - 72) / 96) * 30;
  if (hoursSincePublish <= 336) return 40 - ((hoursSincePublish - 168) / 168) * 20;
  return 10;
}

export function calculateOverallScore(scores: {
  importance: number;
  novelty: number;
  trend: number;
  recency: number;
}): number {
  return scores.importance * 0.4 + scores.novelty * 0.2 + scores.trend * 0.2 + scores.recency * 0.2;
}

const CACHE_TTL = {
  homepage: 300,
  trending: 300,
  latest: 120,
  category: 300,
} as const;

const feedSelect = {
  id: true,
  slug: true,
  category: true,
  summary: true,
  whyItMatters: true,
  tags: true,
  importanceScore: true,
  noveltyScore: true,
  trendScore: true,
  recencyScore: true,
  overallScore: true,
  viewCount: true,
  createdAt: true,
  article: {
    select: {
      title: true,
      url: true,
      publishedAt: true,
      source: { select: { name: true } },
    },
  },
};

export async function getHomepageFeed(limit = 50) {
  const cacheKey = "feed:homepage";
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const signals = await prisma.signal.findMany({
    where: { status: "published" },
    select: feedSelect,
    orderBy: { overallScore: "desc" },
    take: limit,
  });

  await redis.setex(cacheKey, CACHE_TTL.homepage, JSON.stringify(signals));
  return signals;
}

export async function getLatestFeed(limit = 50) {
  const cacheKey = "feed:latest";
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const signals = await prisma.signal.findMany({
    where: { status: "published" },
    select: feedSelect,
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  await redis.setex(cacheKey, CACHE_TTL.latest, JSON.stringify(signals));
  return signals;
}

export async function getTrendingFeed(limit = 50) {
  const cacheKey = "feed:trending";
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const signals = await prisma.signal.findMany({
    where: { status: "published" },
    select: feedSelect,
    orderBy: [{ trendScore: "desc" }, { createdAt: "desc" }],
    take: limit,
  });

  await redis.setex(cacheKey, CACHE_TTL.trending, JSON.stringify(signals));
  return signals;
}

export async function getCategoryFeed(category: string, limit = 50) {
  const cacheKey = `feed:category:${category}`;
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const signals = await prisma.signal.findMany({
    select: feedSelect,
    where: { category: category as never, status: "published" },
    orderBy: { overallScore: "desc" },
    take: limit,
  });

  await redis.setex(cacheKey, CACHE_TTL.category, JSON.stringify(signals));
  return signals;
}

export async function invalidateFeedCaches() {
  const keys = await redis.keys("feed:*");
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}

export async function recalculateTrendMomentum() {
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const trends = await prisma.trend.findMany({
    where: { isActive: true },
    select: { id: true, slug: true },
  });

  let updated = 0;

  for (const trend of trends) {
    const [recentCount, olderCount] = await Promise.all([
      prisma.trendSignal.count({
        where: { trendId: trend.id, createdAt: { gte: sevenDaysAgo } },
      }),
      prisma.trendSignal.count({
        where: {
          trendId: trend.id,
          createdAt: { gte: thirtyDaysAgo, lt: sevenDaysAgo },
        },
      }),
    ]);

    const weeklyRate = recentCount;
    const priorWeeklyRate = olderCount / 3;

    let momentumScore = 50;
    if (priorWeeklyRate > 0) {
      const velocity = weeklyRate / Math.max(priorWeeklyRate, 1);
      momentumScore = Math.min(100, Math.round(50 + (velocity - 1) * 25));
    } else if (weeklyRate > 0) {
      momentumScore = Math.min(85, 50 + weeklyRate * 5);
    }

    await prisma.trend.update({
      where: { id: trend.id },
      data: { momentumScore, updatedAt: now },
    });
    updated++;
  }

  return { updated, total: trends.length };
}

export async function recalculateScores() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const signals = await prisma.signal.findMany({
    where: { createdAt: { gte: thirtyDaysAgo } },
    select: {
      id: true,
      recencyScore: true,
      overallScore: true,
      createdAt: true,
      article: { select: { publishedAt: true } },
    },
  });

  let updated = 0;
  for (const signal of signals) {
    const publishedAt = signal.article?.publishedAt || signal.createdAt;
    const newRecencyScore = calculateRecencyScore(publishedAt);
    const recencyDiff = Math.abs(newRecencyScore - signal.recencyScore);

    if (recencyDiff > 1) {
      const newOverallScore =
        signal.overallScore - signal.recencyScore * 0.2 + newRecencyScore * 0.2;

      await prisma.signal.update({
        where: { id: signal.id },
        data: {
          recencyScore: newRecencyScore,
          overallScore: newOverallScore,
        },
      });
      updated++;
    }
  }

  await invalidateFeedCaches();
  return { updated, total: signals.length };
}
