import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin";
import { buildNewsThreads } from "@/lib/news-thread-builder";
import { syncExistingSignalEntities } from "@/lib/news-graph";

export async function POST(request: NextRequest) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const body = await request.json().catch(() => ({}));
  const mode = body.mode === "threads" || body.mode === "all" ? body.mode : "entities";
  const limit = Number(body.limit) || 100;
  const result: Record<string, unknown> = {};

  if (mode === "entities" || mode === "all") {
    result.entities = await syncExistingSignalEntities(limit);
  }
  if (mode === "threads" || mode === "all") {
    result.threads = await buildNewsThreads({ limit, force: Boolean(body.force) });
  }

  return NextResponse.json({ success: true, mode, result });
}
