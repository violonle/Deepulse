import { redis } from "./redis";

export type CacheKey =
  | "feed:homepage"
  | "feed:latest"
  | "feed:trending"
  | `feed:category:${string}`
  | `feed:personalized:${string}`
  | `topic:${string}`
  | `trend:${string}`
  | `stats:signals_total`
  | `stats:signals_today`;

const CACHE_TTL: Record<string, number> = {
  "feed:homepage": 300,
  "feed:latest": 120,
  "feed:trending": 300,
  "feed:category:*": 300,
  "feed:personalized:*": 300,
  "topic:*": 600,
  "trend:*": 600,
  "stats:*": 600,
};

function getTTL(key: string): number {
  for (const [pattern, ttl] of Object.entries(CACHE_TTL)) {
    if (pattern.endsWith("*")) {
      const prefix = pattern.slice(0, -1);
      if (key.startsWith(prefix)) return ttl;
    }
  }
  return 300;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const data = await redis.get(key);
    if (!data) return null;
    return JSON.parse(data) as T;
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, data: unknown, ttlOverride?: number): Promise<void> {
  try {
    const ttl = ttlOverride || getTTL(key);
    await redis.setex(key, ttl, JSON.stringify(data));
  } catch {
    // Cache write failure is non-critical
  }
}

export async function cacheInvalidate(pattern: string): Promise<void> {
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch {
    // Invalidation failure is non-critical
  }
}

export async function cacheInvalidateFeed(): Promise<void> {
  await cacheInvalidate("feed:*");
}

export async function cacheInvalidateTopic(slug: string): Promise<void> {
  await redis.del(`topic:${slug}`);
}

export async function cacheInvalidateTrend(slug: string): Promise<void> {
  await redis.del(`trend:${slug}`);
}

export async function getCacheStats(): Promise<{ keys: number; memory: string }> {
  try {
    const info = await redis.info("memory");
    const usedMemory = info.match(/used_memory_human:(.+)/)?.[1]?.trim() || "unknown";
    const keys = await redis.dbsize();
    return { keys, memory: usedMemory };
  } catch {
    return { keys: 0, memory: "unknown" };
  }
}
