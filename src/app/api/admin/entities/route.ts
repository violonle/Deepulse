import { NextRequest, NextResponse } from "next/server";
import { EntityType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET(request: NextRequest) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const type = request.nextUrl.searchParams.get("type");
  const search = request.nextUrl.searchParams.get("search")?.trim();
  const entities = await prisma.entity.findMany({
    where: {
      ...(type && type !== "all" ? { type: type as EntityType } : {}),
      ...(search ? { name: { contains: search, mode: "insensitive" } } : {}),
    },
    include: {
      _count: { select: { outgoingRelations: true, incomingRelations: true, mentions: true } },
    },
    orderBy: [{ mentions: { _count: "desc" } }, { createdAt: "desc" }],
    take: 200,
  });
  return NextResponse.json({ entities });
}
