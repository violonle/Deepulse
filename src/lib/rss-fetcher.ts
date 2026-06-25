import Parser from "rss-parser";
import { createHash } from "crypto";

export interface ParsedArticle {
  title: string;
  url: string;
  publishedAt: Date;
  sourceId: string;
}

const parser = new Parser({
  timeout: 10000,
  headers: {
    "User-Agent": "TechPulse/1.0 (RSS Fetcher)",
  },
});

const MAX_ITEMS_PER_SOURCE = parseInt(process.env.RSS_MAX_ITEMS_PER_SOURCE || "50", 10);

export async function fetchRSSFeed(
  rssUrl: string,
  sourceId: string
): Promise<{ articles: ParsedArticle[]; durationMs: number }> {
  const start = Date.now();

  try {
    const feed = await parser.parseURL(rssUrl);

    const articles: ParsedArticle[] = feed.items
      .filter((item) => item.title && item.link)
      .map((item) => ({
        title: item.title!.trim(),
        url: item.link!,
        publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
        sourceId,
      }))
      .filter((article) => !Number.isNaN(article.publishedAt.getTime()))
      .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
      .slice(0, MAX_ITEMS_PER_SOURCE);

    return {
      articles,
      durationMs: Date.now() - start,
    };
  } catch (error) {
    throw error;
  }
}

export function generateContentHash(title: string): string {
  return createHash("sha256").update(title.toLowerCase().trim()).digest("hex");
}
