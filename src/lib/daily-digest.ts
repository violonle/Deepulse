import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type DailyDigestItem = {
  title: string;
  summary: string;
  source: string;
  url: string;
};

export type DailyDigestContent = {
  overview: string;
  sections: Array<{ title: string; items: DailyDigestItem[] }>;
  highlights: string[];
};

const LEGACY_SECTION_LABELS: Record<string, string> = {
  人工智能: "Artificial Intelligence",
  电动出行: "Electric Mobility",
  能源系统: "Energy Systems",
  气候科技: "Climate Tech",
  机器人: "Robotics",
  半导体: "Semiconductors",
  航天科技: "Space Systems",
};

const CATEGORY_LABELS: Record<string, string> = {
  ai: "Artificial Intelligence",
  ev: "Electric Mobility",
  energy: "Energy Systems",
  climate_tech: "Climate Tech",
  robotics: "Robotics",
  semiconductors: "Semiconductors",
  space: "Space Systems",
};

export function parseDailyDigestContent(
  value: unknown,
  appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
): DailyDigestContent {
  let parsed = value;
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      parsed = null;
    }
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { overview: "", sections: [], highlights: [] };
  }

  const record = parsed as Record<string, unknown>;
  return {
    overview: typeof record.overview === "string" ? record.overview : "",
    sections: Array.isArray(record.sections)
      ? record.sections.flatMap((section) => {
          if (!section || typeof section !== "object") return [];
          const item = section as { title?: unknown; items?: unknown };
          const title =
            typeof item.title === "string"
              ? LEGACY_SECTION_LABELS[item.title] || item.title
              : "Uncategorized";
          const items = Array.isArray(item.items)
            ? item.items.flatMap((rawItem) => {
                if (!rawItem || typeof rawItem !== "object") return [];
                const entry = rawItem as Partial<DailyDigestItem>;
                if (typeof entry.title !== "string") return [];
                const url = typeof entry.url === "string" ? entry.url : "";
                let normalizedUrl = url;
                try {
                  const parsedUrl = new URL(url, appUrl);
                  if (parsedUrl.pathname.startsWith("/news/")) {
                    normalizedUrl = `${parsedUrl.pathname}${parsedUrl.search}`;
                  }
                } catch {
                  normalizedUrl = url;
                }
                return [
                  {
                    title: entry.title,
                    summary: typeof entry.summary === "string" ? entry.summary : "",
                    source: typeof entry.source === "string" ? entry.source : "Unknown source",
                    url: normalizedUrl,
                  } satisfies DailyDigestItem,
                ];
              })
            : [];
          return [{ title, items }];
        })
      : [],
    highlights: Array.isArray(record.highlights)
      ? record.highlights.filter((item): item is string => typeof item === "string")
      : [],
  };
}

export async function generateDailyDigest(date = new Date()) {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);

  const existing = await prisma.dailyDigest.findUnique({ where: { date: day } });
  if (existing) return { digest: existing, created: false };

  const signals = await prisma.signal.findMany({
    where: { status: "published" },
    select: {
      slug: true,
      summary: true,
      category: true,
      overallScore: true,
      article: { select: { title: true, source: { select: { name: true } } } },
    },
    orderBy: [{ overallScore: "desc" }, { createdAt: "desc" }],
    take: 30,
  });

  if (signals.length === 0) return { digest: null, created: false };

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const sections = Object.entries(CATEGORY_LABELS)
    .map(([category, title]) => ({
      title,
      items: signals
        .filter((signal) => signal.category === category)
        .slice(0, 5)
        .map((signal) => ({
          title: signal.article.title,
          summary: signal.summary,
          source: signal.article.source.name,
          url: `${baseUrl}/news/${signal.slug}`,
        })),
    }))
    .filter((section) => section.items.length > 0);

  const content: DailyDigestContent = {
    overview: `Today's brief surfaces ${signals.length} high-priority technology signals across ${sections.length} sectors.`,
    sections,
    highlights: signals.slice(0, 3).map((signal) => signal.summary),
  };
  const dateLabel = day.toISOString().slice(0, 10);
  const digest = await prisma.dailyDigest.create({
    data: {
      date: day,
      title: `Deepulse Daily Brief - ${dateLabel}`,
      content: content as unknown as Prisma.InputJsonValue,
      stats: { signalCount: signals.length, sectionCount: sections.length },
    },
  });

  return { digest, created: true };
}
