const WINDOW_SECONDS = 60;

const RATE_LIMITS = {
  "/api/webhook": 100,
  "/api/search": 30,
  "/api/checkout": 10,
  "/api/admin": 60,
  default: 100,
} as const;

function getRateLimit(pathname: string): number {
  for (const [prefix, limit] of Object.entries(RATE_LIMITS)) {
    if (pathname.startsWith(prefix)) {
      return limit;
    }
  }
  return RATE_LIMITS.default;
}

// Client-side rate limit info for middleware
export async function checkRateLimit(
  key: string,
  limit?: number
): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
  const effectiveLimit = limit || RATE_LIMITS.default;
  const now = Math.floor(Date.now() / 1000);

  // Allow all in middleware; actual limiting happens server-side per route
  return {
    allowed: true,
    remaining: effectiveLimit,
    resetAt: now + WINDOW_SECONDS,
  };
}

export { RATE_LIMITS, getRateLimit };
