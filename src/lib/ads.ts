import { prisma } from "@/lib/prisma";

export type AdSlotType =
  | "HEADER"
  | "SIDEBAR_TOP"
  | "SIDEBAR_MIDDLE"
  | "FEED_INLINE"
  | "NEWSLETTER_TOP"
  | "NEWSLETTER_MIDDLE"
  | "NEWSLETTER_BOTTOM";

export async function getActiveAd(slot: AdSlotType) {
  const now = new Date();

  const ad = await prisma.advertisement.findFirst({
    where: {
      slot,
      status: "active",
      startDate: { lte: now },
      endDate: { gte: now },
    },
    orderBy: { createdAt: "desc" },
  });

  return ad;
}

export async function trackImpression(adId: string, userId?: string, pageUrl?: string) {
  await prisma.adImpression.create({
    data: {
      adId,
      userId: userId || null,
      pageUrl: pageUrl || null,
      clicked: false,
    },
  });

  await prisma.advertisement.update({
    where: { id: adId },
    data: { impressions: { increment: 1 } },
  });
}

export async function trackClick(adId: string) {
  const impression = await prisma.adImpression.findFirst({
    where: { adId, clicked: false },
    orderBy: { createdAt: "desc" },
  });

  if (impression) {
    await prisma.adImpression.update({
      where: { id: impression.id },
      data: { clicked: true },
    });
  }

  await prisma.advertisement.update({
    where: { id: adId },
    data: { clicks: { increment: 1 } },
  });
}

export async function getAdAnalytics(adId: string) {
  const ad = await prisma.advertisement.findUnique({
    where: { id: adId },
    include: {
      adImpressions: {
        select: { clicked: true, createdAt: true },
      },
    },
  });

  if (!ad) return null;

  const impressions = ad.adImpressions.length;
  const clicks = ad.adImpressions.filter((i) => i.clicked).length;
  const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;

  return {
    ...ad,
    impressions,
    clicks,
    ctr: Math.round(ctr * 100) / 100,
  };
}
