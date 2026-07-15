import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin";
import { generateDailyDigest } from "@/lib/daily-digest";

export async function POST() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;
  const result = await generateDailyDigest();
  return NextResponse.json({ success: true, created: result.created, digest: result.digest });
}
