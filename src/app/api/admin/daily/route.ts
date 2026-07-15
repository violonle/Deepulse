import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;
  const digests = await prisma.dailyDigest.findMany({ orderBy: { date: "desc" }, take: 50 });
  return NextResponse.json({ digests });
}
