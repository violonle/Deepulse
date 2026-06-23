import { redis } from "@/lib/redis";

const WINDOW_SECONDS = 60;

const RATE_LIMITS = {
  "/api/webhook": 100,
  "/api/search": 30,
  "/api/checkout": 10,
  "/api/admin": 60,
  default: 100,
} as const;

// Server-side rate limiting using Redis
export async function checkRateLimitServer(
  key: string,
  limit?: number
): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
  const effectiveLimit = limit || RATE_LIMITS.default;
  const now = Math.floor(Date.now() / 1000);
  const windowKey = `ratelimit:${key}:${Math.floor(now / WINDOW_SECONDS)}`;

  try {
    const current = await redis.incr(windowKey);
    const ttl = await redis.ttl(windowKey);
    const resetAt = now + (ttl > 0 ? ttl : WINDOW_SECONDS);

    if (current === 1) {
      await redis.expire(windowKey, WINDOW_SECONDS);
    }

    const remaining = Math.max(0, effectiveLimit - current);

    return {
      allowed: current <= effectiveLimit,
      remaining,
      resetAt,
    };
  } catch (error) {
    console.error("[RateLimit] Redis error:", error);
    // Fail open - allow request if Redis fails
    return {
      allowed: true,
      remaining: effectiveLimit,
      resetAt: now + WINDOW_SECONDS,
    };
  }
}
