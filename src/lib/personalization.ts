import { prisma } from "@/lib/prisma";
import { UserEventType, SignalCategory } from "@prisma/client";

export async function trackEvent(params: {
  userId?: string;
  eventType: UserEventType;
  signalId?: string;
  category?: SignalCategory;
  searchQuery?: string;
  sessionId?: string;
  metadata?: Record<string, unknown>;
}) {
  return prisma.userEvent.create({
    data: {
      userId: params.userId || null,
      eventType: params.eventType,
      signalId: params.signalId || null,
      category: params.category || null,
      searchQuery: params.searchQuery || null,
      sessionId: params.sessionId || null,
      metadata: params.metadata ? JSON.parse(JSON.stringify(params.metadata)) : undefined,
    },
  });
}

function timeDecayFactor(createdAt: Date, halfLifeDays = 7): number {
  const daysSince = (Date.now() - createdAt.getTime()) / (24 * 60 * 60 * 1000);
  return Math.pow(0.5, daysSince / halfLifeDays);
}

export async function calculateInterestVector(userId: string) {
  const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);

  const [events, follows] = await Promise.all([
    prisma.userEvent.findMany({
      where: {
        userId,
        createdAt: { gte: sixtyDaysAgo },
        signalId: { not: null },
      },
      include: {
        signal: { select: { category: true } },
      },
    }),
    prisma.userFollow.findMany({
      where: { userId },
    }),
  ]);

  const scores: Record<string, number> = {};

  const eventWeights: Record<string, number> = {
    signal_click: 1.0,
    bookmark_add: 2.5,
    category_view: 0.5,
    search_query: 0.8,
    newsletter_click: 0.7,
    topic_subscribe: 1.5,
    follow_add: 2.0,
  };

  for (const event of events) {
    const category = event.signal?.category;
    if (!category) continue;

    const baseWeight = eventWeights[event.eventType] ?? 0.3;
    const decay = timeDecayFactor(event.createdAt);
    scores[category] = (scores[category] ?? 0) + baseWeight * decay;
  }

  const followBoost: Record<string, number> = {};
  for (const follow of follows) {
    const category = follow.entityType === "topic" ? follow.entityId : null;
    if (category) {
      followBoost[category] = (followBoost[category] ?? 0) + 1.5;
    }
  }

  for (const [category, boost] of Object.entries(followBoost)) {
    scores[category] = (scores[category] ?? 0) + boost;
  }

  const maxScore = Math.max(...Object.values(scores), 1);
  const normalized = Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, v / maxScore]));

  for (const [category, weight] of Object.entries(normalized)) {
    await prisma.userInterest.upsert({
      where: { userId_category: { userId, category: category as SignalCategory } },
      update: { weight, source: "implicit", updatedAt: new Date() },
      create: {
        userId,
        category: category as SignalCategory,
        weight,
        source: "implicit",
      },
    });
  }

  return normalized;
}

export async function getPersonalizedFeed(userId: string, limit = 50) {
  const interests = await prisma.userInterest.findMany({
    where: { userId },
  });

  const interestMap = Object.fromEntries(interests.map((i) => [i.category, i.weight]));

  const signals = await prisma.signal.findMany({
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
    orderBy: { overallScore: "desc" },
    take: 200,
  });

  const scored = signals.map((s) => ({
    ...s,
    personalizedScore: s.overallScore + (interestMap[s.category] ?? 0) * 20,
  }));

  scored.sort((a, b) => b.personalizedScore - a.personalizedScore);

  return scored.slice(0, limit);
}

export async function invalidateUserFeedCache(userId: string) {
  const { redis } = await import("./redis");
  const keys = await redis.keys(`feed:personalized:${userId}:*`);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
