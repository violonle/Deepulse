import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://techpulse.io";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [signals, topics, trends, entities, threads, digests] = await Promise.all([
    prisma.signal.findMany({
      where: { status: "published" },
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
    prisma.entity.findMany({ select: { id: true, updatedAt: true } }),
    prisma.newsThread.findMany({ select: { id: true, updatedAt: true } }),
    prisma.dailyDigest.findMany({ select: { id: true, date: true }, take: 100 }),
  ]);

  const categories = ["ai", "ev", "energy", "climate_tech", "robotics", "semiconductors", "space"];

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
      url: `${APP_URL}/graph`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${APP_URL}/thread`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${APP_URL}/daily`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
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
    ...entities.map((entity) => ({
      url: `${APP_URL}/graph/entity/${entity.id}`,
      lastModified: entity.updatedAt || new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    ...threads.map((thread) => ({
      url: `${APP_URL}/thread/${thread.id}`,
      lastModified: thread.updatedAt || new Date(),
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    ...digests.map((digest) => ({
      url: `${APP_URL}/daily?date=${digest.date.toISOString().slice(0, 10)}`,
      lastModified: digest.date,
      changeFrequency: "daily" as const,
      priority: 0.5,
    })),
  ];
}
