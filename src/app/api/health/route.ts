import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { redis } from "@/lib/redis";

export async function GET() {
  const checks: Record<string, { status: string; latency?: number }> = {};
  let healthy = true;

  // Database check
  try {
    const start = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    checks.database = { status: "ok", latency: Date.now() - start };
  } catch {
    checks.database = { status: "error" };
    healthy = false;
  }

  // Redis check
  try {
    const start = Date.now();
    await redis.ping();
    checks.redis = { status: "ok", latency: Date.now() - start };
  } catch {
    checks.redis = { status: "error" };
    healthy = false;
  }

  const response = {
    status: healthy ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    checks,
  };

  return NextResponse.json(response, {
    status: healthy ? 200 : 503,
    headers: {
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}
