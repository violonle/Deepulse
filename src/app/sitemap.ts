import type { MetadataRoute } from "next";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://techpulse.io";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();

  try {
    const [signals, topics, trends] = await Promise.all([
      prisma.signal.findMany({
        select: { slug: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 50000,
      }),
      prisma.topic.findMany({
        select: { slug: true, updatedAt: true },
      }),
      prisma.trend.findMany({
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const categories = [
      "ai",
      "ev",
      "energy",
      "climate_tech",
      "robotics",
      "semiconductors",
      "space",
    ];

    return [
      { url: APP_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
      {
        url: `${APP_URL}/latest`,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 0.9,
      },
      {
        url: `${APP_URL}/trending`,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 0.9,
      },
      {
        url: `${APP_URL}/search`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.5,
      },
      {
        url: `${APP_URL}/pricing`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.7,
      },
      ...categories.map((slug) => ({
        url: `${APP_URL}/category/${slug}`,
        lastModified: new Date(),
        changeFrequency: "daily" as const,
        priority: 0.8,
      })),
      ...topics.map((t) => ({
        url: `${APP_URL}/topic/${t.slug}`,
        lastModified: t.updatedAt || new Date(),
        changeFrequency: "daily" as const,
        priority: 0.8,
      })),
      ...trends.map((t) => ({
        url: `${APP_URL}/trends/${t.slug}`,
        lastModified: t.updatedAt || new Date(),
        changeFrequency: "daily" as const,
        priority: 0.8,
      })),
      ...signals.map((s) => ({
        url: `${APP_URL}/news/${s.slug}`,
        lastModified: s.createdAt,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ];
  } finally {
    await prisma.$disconnect();
  }
}
