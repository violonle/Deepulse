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

const NON_NEWS_PATTERNS = [
  /\bcoupon(s)?\b/i,
  /\bpromo code(s)?\b/i,
  /\bdiscount code(s)?\b/i,
  /\b\d{1,2}%\s+off\b/i,
  /\bdeals?\b/i,
  /\bsale\b/i,
];

function isNewsLikeArticle(title: string, url: string): boolean {
  const value = `${title} ${url}`;
  return !NON_NEWS_PATTERNS.some((pattern) => pattern.test(value));
}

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
      .filter((article) => isNewsLikeArticle(article.title, article.url))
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
