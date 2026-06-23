import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "";

// 检测是否使用 Upstash (rediss://)
const isUpstash = redisUrl.startsWith("rediss://");

let _redis: Redis | null = null;

function getRedis(): Redis {
  if (!_redis) {
    const url = redisUrl || "redis://localhost:6379";
    _redis = new Redis(url, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      lazyConnect: true,
      retryStrategy: () => null,
      connectTimeout: 5000,
      tls: isUpstash ? {} : undefined,
    });
  }
  return _redis;
}

// 安全调用包装器
async function safeRedisCall<T>(fn: (redis: Redis) => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn(getRedis());
  } catch (error: any) {
    // Redis 连接失败时静默返回默认值，不���响页面渲染
    console.warn("Redis error:", error?.code || error?.message || "unknown");
    return fallback;
  }
}

export const redis = {
  async get(key: string): Promise<string | null> {
    return safeRedisCall((r) => r.get(key), null);
  },
  async setex(key: string, seconds: number, value: string): Promise<void> {
    await safeRedisCall((r) => r.setex(key, seconds, value), undefined);
  },
  async set(key: string, value: string): Promise<void> {
    await safeRedisCall((r) => r.set(key, value), undefined);
  },
  async del(...keys: string[]): Promise<void> {
    await safeRedisCall((r) => r.del(...keys), undefined);
  },
  async keys(pattern: string): Promise<string[]> {
    return safeRedisCall((r) => r.keys(pattern), []);
  },
  async exists(key: string): Promise<number> {
    return safeRedisCall((r) => r.exists(key), 0);
  },
  async expire(key: string, seconds: number): Promise<void> {
    await safeRedisCall((r) => r.expire(key, seconds), undefined);
  },
  async incr(key: string): Promise<number> {
    return safeRedisCall((r) => r.incr(key), 0);
  },
  async ping(): Promise<string> {
    return safeRedisCall((r) => r.ping(), "PONG");
  },
  async info(section?: string): Promise<string> {
    return safeRedisCall((r) => r.info(section || "memory"), "");
  },
  async dbsize(): Promise<number> {
    return safeRedisCall((r) => r.dbsize(), 0);
  },
  async ttl(key: string): Promise<number> {
    return safeRedisCall((r) => r.ttl(key), 0);
  },
};

export function getRedisConnection() {
  return { url: redisUrl };
}

export function getRedisUrl(): string {
  return redisUrl;
}
