import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasAccess } from "@/lib/plan-gate";

const allowedTypes = new Set(["company", "topic", "trend", "keyword"]);

export async function GET() {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const watchlist = await prisma.watchlist.findMany({
    where: { userId },
    include: {
      alertRules: {
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ watchlist });
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { plan: true } });
  if (!hasAccess(user?.plan ?? "free", "premium")) {
    return NextResponse.json({ error: "Premium required" }, { status: 403 });
  }

  const { type, keyword, notifyEmail } = await request.json();
  const normalizedKeyword = typeof keyword === "string" ? keyword.trim() : "";

  if (typeof type !== "string" || !allowedTypes.has(type) || !normalizedKeyword) {
    return NextResponse.json({ error: "valid type and keyword required" }, { status: 400 });
  }

  const item = await prisma.watchlist.upsert({
    where: {
      userId_type_keyword: {
        userId,
        type: type as never,
        keyword: normalizedKeyword,
      },
    },
    update: {
      notifyEmail: notifyEmail !== false,
    },
    create: {
      userId,
      type: type as never,
      keyword: normalizedKeyword,
      notifyEmail: notifyEmail !== false,
    },
    include: {
      alertRules: true,
    },
  });

  return NextResponse.json({ item });
}
