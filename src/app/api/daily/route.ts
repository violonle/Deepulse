import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseDailyDigestContent } from "@/lib/daily-digest";

function normalizeTitle(title: string, date: Date) {
  if (title.includes("日报")) return `Deepulse Daily Brief - ${date.toISOString().slice(0, 10)}`;
  return title;
}

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  const where = date
    ? {
        date: {
          gte: new Date(`${date}T00:00:00.000Z`),
          lt: new Date(`${date}T23:59:59.999Z`),
        },
      }
    : undefined;

  const [daily, digests] = await Promise.all([
    prisma.dailyDigest.findFirst({ where, orderBy: { date: "desc" } }),
    prisma.dailyDigest.findMany({
      select: { id: true, date: true, title: true },
      orderBy: { date: "desc" },
      take: 30,
    }),
  ]);

  return NextResponse.json({
    daily: daily
      ? {
          ...daily,
          title: normalizeTitle(daily.title, daily.date),
          content: parseDailyDigestContent(daily.content),
        }
      : null,
    digests,
  });
}
