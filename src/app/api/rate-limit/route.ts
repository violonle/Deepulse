import { NextRequest, NextResponse } from "next/server";
import { checkRateLimitServer } from "@/lib/rate-limit-server";

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  const pathname = request.nextUrl.searchParams.get("path") || "/api/default";

  const limitMap: Record<string, number> = {
    "/api/webhook": 100,
    "/api/search": 30,
    "/api/checkout": 10,
    "/api/admin": 60,
  };

  let limit = 100;
  for (const [prefix, l] of Object.entries(limitMap)) {
    if (pathname.startsWith(prefix)) {
      limit = l;
      break;
    }
  }

  // Dynamic import to use Redis only in server context
  const { checkRateLimitServer } = await import("@/lib/rate-limit-server");
  const result = await checkRateLimitServer(`api:${ip}`, limit);

  return NextResponse.json(result, {
    status: result.allowed ? 200 : 429,
    headers: {
      "X-RateLimit-Limit": String(limit),
      "X-RateLimit-Remaining": String(result.remaining),
      "X-RateLimit-Reset": String(result.resetAt),
    },
  });
}
