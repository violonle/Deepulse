import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const [signalCount, articleCount, userCount, errorCount, plans, recentSignals] =
      await Promise.all([
        prisma.signal.count(),
        prisma.article.count(),
        prisma.user.count(),
        prisma.errorLog.count({ where: { resolved: false } }),
        prisma.user.groupBy({
          by: ["plan"],
          _count: { id: true },
        }),
        prisma.signal.findMany({
          select: {
            slug: true,
            category: true,
            overallScore: true,
            createdAt: true,
            article: { select: { title: true, source: { select: { name: true } } } },
          },
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
      ]);

    const plansObj = Object.fromEntries(plans.map((p) => [p.plan, p._count.id]));

    return NextResponse.json({
      signalCount,
      articleCount,
      userCount,
      errorCount,
      plans: {
        free: plansObj.free || 0,
        premium: (plansObj.premium || 0) + (plansObj.pro || 0) + (plansObj.intelligence || 0),
      },
      recentSignals: recentSignals.map((s) => ({
        slug: s.slug,
        category: s.category,
        overallScore: s.overallScore,
        createdAt: s.createdAt,
        article: s.article,
      })),
    });
  } catch (error) {
    console.error("Stats failed:", error);
    return NextResponse.json({
      signalCount: 0,
      articleCount: 0,
      userCount: 0,
      errorCount: 0,
      plans: { free: 0, premium: 0 },
      recentSignals: [],
    });
  }
}
