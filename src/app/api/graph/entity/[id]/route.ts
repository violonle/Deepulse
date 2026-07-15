import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const entity = await prisma.entity.findUnique({
    where: { id },
    include: {
      outgoingRelations: {
        include: {
          toEntity: true,
          sourceArticle: { select: { id: true, title: true, url: true } },
        },
        orderBy: { confidence: "desc" },
      },
      incomingRelations: {
        include: {
          fromEntity: true,
          sourceArticle: { select: { id: true, title: true, url: true } },
        },
        orderBy: { confidence: "desc" },
      },
      mentions: {
        include: {
          article: {
            select: {
              id: true,
              title: true,
              url: true,
              publishedAt: true,
              source: { select: { name: true } },
              signal: { select: { slug: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 30,
      },
      _count: { select: { outgoingRelations: true, incomingRelations: true, mentions: true } },
    },
  });

  if (!entity) return NextResponse.json({ error: "Entity not found" }, { status: 404 });
  return NextResponse.json(entity);
}
