import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fetchRSSFeed, generateContentHash } from "@/lib/rss-fetcher";

export const maxDuration = 300;

// Vercel Cron 触发时带有特定的 header
function isCronRequest(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET;
  return Boolean(cronSecret) && request.headers.get("authorization") === `Bearer ${cronSecret}`;
}

const MAX_SOURCES_PER_RUN = parseInt(process.env.CRON_RSS_MAX_SOURCES || "10", 10);

// 处理单个 source 的 RSS 抓取
async function processSource(sourceId: string, sourceName: string, rssUrl: string) {
  const start = Date.now();
  let articlesFound = 0;
  let articlesNew = 0;
  let durationMs = 0;
  const errors: string[] = [];

  try {
    const feedResult = await fetchRSSFeed(rssUrl, sourceId);
    const articles = feedResult.articles;
    durationMs = feedResult.durationMs;
    articlesFound = articles.length;

    for (const article of articles) {
      try {
        const contentHash = generateContentHash(article.title);

        // 检查是否已存在（去重）
        const existing = await prisma.article.findFirst({
          where: {
            OR: [{ url: article.url }, { contentHash }],
          },
        });

        if (existing) {
          continue;
        }

        // 创建 Article (status = pending，等待 pipeline 处理)
        await prisma.article.create({
          data: {
            sourceId: article.sourceId,
            title: article.title,
            url: article.url,
            publishedAt: article.publishedAt,
            contentHash,
            status: "pending",
          },
        });

        articlesNew++;
      } catch (articleError) {
        const errMsg = articleError instanceof Error ? articleError.message : "Article save failed";
        errors.push(errMsg);
      }
    }

    // 更新源的 lastFetchedAt
    await prisma.source.update({
      where: { id: sourceId },
      data: { lastFetchedAt: new Date() },
    });

    await prisma.rssFetchLog.create({
      data: {
        sourceId,
        status: errors.length > 0 ? "failed" : "success",
        articlesFound,
        articlesNew,
        durationMs,
        errorMessage: errors.length > 0 ? errors.slice(0, 5).join("; ") : null,
      },
    });

    return { sourceId, sourceName, articlesFound, articlesNew, errors };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : "Unknown error";
    await prisma.rssFetchLog.create({
      data: {
        sourceId,
        status: "failed",
        articlesFound,
        articlesNew,
        durationMs: Date.now() - start,
        errorMessage: errMsg,
      },
    });

    await prisma.source.update({
      where: { id: sourceId },
      data: { lastFetchedAt: new Date() },
    });

    return { sourceId, sourceName, articlesFound: 0, articlesNew: 0, errors: [errMsg] };
  }
}

export async function GET(request: Request) {
  // 安全检查：只在 Vercel 环境中允许 cron 触发
  if (!isCronRequest(request)) {
    // 开发环境下也允许调用（通过环境变量控制）
    if (process.env.NODE_ENV === "development" && process.env.ALLOW_CRON === "true") {
      console.log("[Cron RSS] Development mode - allowing cron execution");
    } else {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    // 获取所有活跃的 RSS 源
    const sources = await prisma.source.findMany({
      where: { active: true },
      select: { id: true, name: true, rssUrl: true },
      orderBy: [{ lastFetchedAt: "asc" }, { name: "asc" }],
      take: MAX_SOURCES_PER_RUN,
    });

    console.log(`[Cron RSS] Processing ${sources.length} sources`);

    const results = [];

    for (const source of sources) {
      const result = await processSource(source.id, source.name, source.rssUrl);
      results.push(result);
    }

    // 统计待处理的文章数量
    const pendingCount = await prisma.article.count({
      where: { status: "pending" },
    });

    const totalArticlesFound = results.reduce((sum, r) => sum + r.articlesFound, 0);
    const totalArticlesNew = results.reduce((sum, r) => sum + r.articlesNew, 0);
    const totalErrors = results.reduce((sum, r) => sum + r.errors.length, 0);

    return NextResponse.json({
      success: true,
      processed: results.length,
      totalArticlesFound,
      totalArticlesNew,
      pendingArticles: pendingCount,
      totalErrors,
      results,
    });
  } catch (error) {
    console.error("[Cron RSS] Error:", error);
    return NextResponse.json(
      {
        error: "RSS cron failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
