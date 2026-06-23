import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

// 检测是否使用 Upstash (rediss://)
const isUpstash = redisUrl.startsWith("rediss://");

let _redis: Redis | null = null;

function createRedisInstance(): Redis {
  return new Redis(redisUrl, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    // Upstash 需要启用 TLS
    tls: isUpstash ? {} : undefined,
    // 如果是 rediss:// 不需要额外配置，ioredis 会自动处理
    lazyConnect: true,
  });
}

export const redis = new Proxy({} as Redis, {
  get(_target, prop: string | symbol) {
    if (!_redis) {
      _redis = createRedisInstance();
    }
    return Reflect.get(_redis, prop, _redis);
  },
});

export function getRedisConnection() {
  return { url: redisUrl };
}

export function getRedisUrl(): string {
  return redisUrl;
}
