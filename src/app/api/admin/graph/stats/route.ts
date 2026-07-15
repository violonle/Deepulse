import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;
  const [entities, relations, mentions, threads] = await Promise.all([
    prisma.entity.count(),
    prisma.entityRelation.count(),
    prisma.entityMention.count(),
    prisma.newsThread.count(),
  ]);
  return NextResponse.json({ entities, relations, mentions, threads });
}
