import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { cacheGet, cacheSet } from "@/lib/cache";
import { BriefingHome } from "@/components/briefing/BriefingHome";
import { getFollowedSignals } from "@/lib/follows";

export const dynamic = "force-dynamic";

type SignalData = {
  id: string;
  slug: string;
  category: string;
  summary: string;
  overallScore: number;
  importanceScore: number | null;
  noveltyScore: number | null;
  trendScore: number | null;
  recencyScore: number | null;
  tags: unknown;
  whyItMatters: unknown;
  article: {
    title: string;
    publishedAt: Date;
    source: { name: string };
  };
};

type TrendData = {
  id: string;
  name: string;
  slug: string;
  signalCount: number;
  momentumScore: number;
};

type TopicData = {
  id: string;
  name: string;
  slug: string;
  signalCount: number;
};

type WatchlistData = {
  id: string;
  type: string;
  keyword: string;
};

const signalSelect = {
  id: true,
  slug: true,
  category: true,
  summary: true,
  overallScore: true,
  importanceScore: true,
  noveltyScore: true,
  trendScore: true,
  recencyScore: true,
  tags: true,
  whyItMatters: true,
  article: {
    select: {
      title: true,
      publishedAt: true,
      source: { select: { name: true } },
    },
  },
} as const;

async function getDefaultSignals(): Promise<SignalData[]> {
  const cacheKey = "feed:homepage";
  const cached = await cacheGet<SignalData[]>(cacheKey);
  if (cached) return cached;

  const result = await prisma.signal.findMany({
    where: { status: "published" },
    select: signalSelect,
    orderBy: { overallScore: "desc" },
    take: 30,
  });

  await cacheSet(cacheKey, result);
  return result as unknown as SignalData[];
}

async function getPersonalizedSignals(userId: string): Promise<SignalData[]> {
  const cacheKey = `feed:personalized:${userId}`;
  const cached = await cacheGet<SignalData[]>(cacheKey);
  if (cached) return cached;

  const [interests, followedSignals] = await Promise.all([
    prisma.userInterest.findMany({
      where: { userId },
    }),
    getFollowedSignals(userId, 40),
  ]);

  const followedIds = new Set(followedSignals.map((signal) => signal.id));

  const interestMap = Object.fromEntries(
    interests.map((interest) => [interest.category, interest.weight])
  );

  const signals = await prisma.signal.findMany({
    where: { status: "published" },
    select: signalSelect,
    orderBy: { overallScore: "desc" },
    take: 200,
  });

  const scored = signals.map((signal) => ({
    ...signal,
    personalizedScore:
      signal.overallScore +
      (interestMap[signal.category] ?? 0) * 20 +
      (followedIds.has(signal.id) ? 30 : 0),
  }));

  scored.sort((a, b) => b.personalizedScore - a.personalizedScore);
  const result = [
    ...followedSignals.slice(0, 10),
    ...scored.filter((signal) => !followedIds.has(signal.id)),
  ]
    .filter((signal, index, arr) => arr.findIndex((item) => item.id === signal.id) === index)
    .slice(0, 30);

  await cacheSet(cacheKey, result);
  return result as unknown as SignalData[];
}

async function getLatestSignals(): Promise<SignalData[]> {
  const cacheKey = "feed:latest";
  const cached = await cacheGet<SignalData[]>(cacheKey);
  if (cached) return cached;

  const result = await prisma.signal.findMany({
    where: { status: "published" },
    select: signalSelect,
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  await cacheSet(cacheKey, result);
  return result as unknown as SignalData[];
}

async function getTopTrends(): Promise<TrendData[]> {
  return prisma.trend.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      signalCount: true,
      momentumScore: true,
    },
    where: { isActive: true },
    orderBy: { momentumScore: "desc" },
    take: 6,
  });
}

async function getTrendingTopics(): Promise<TopicData[]> {
  return prisma.topic.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      signalCount: true,
    },
    orderBy: [{ isTrending: "desc" }, { signalCount: "desc" }],
    take: 6,
  });
}

async function getWatchlist(userId: string): Promise<WatchlistData[]> {
  return prisma.watchlist.findMany({
    select: {
      id: true,
      type: true,
      keyword: true,
    },
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 4,
  });
}

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const userId = user?.id;

  const [signals, latest, trends, topics, watchlist, interests] = await Promise.all([
    userId ? getPersonalizedSignals(userId) : getDefaultSignals(),
    getLatestSignals(),
    getTopTrends(),
    getTrendingTopics(),
    userId ? getWatchlist(userId) : Promise.resolve([]),
    userId
      ? prisma.userInterest.findMany({
          where: { userId },
          orderBy: { weight: "desc" },
          take: 3,
        })
      : Promise.resolve([]),
  ]);

  const topInterests = interests.map((i) => i.category);

  return (
    <BriefingHome
      signals={signals as never}
      latest={latest as never}
      trends={trends}
      topics={topics}
      watchlist={watchlist as never}
      userId={userId}
      topInterests={topInterests}
    />
  );
}
