import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { analyzeArticle, type AIAnalysisResult } from "@/lib/ai-pipeline";
import {
  mapEntitiesToTopics,
  mapEntitiesToTrends,
  createTopicMappings,
  createTrendMappings,
} from "@/lib/entity-mapper";
import { cacheInvalidateFeed } from "@/lib/cache";
import { isCronRequest } from "@/lib/cron-auth";
import { syncArticleEntities } from "@/lib/news-graph";
import { generateDailyDigest } from "@/lib/daily-digest";

export const maxDuration = 300;

type SignalCategory =
  | "ai"
  | "ev"
  | "energy"
  | "climate_tech"
  | "robotics"
  | "semiconductors"
  | "space";
type SignalStatus = "draft" | "pending_review" | "published" | "archived";

// 配置参数
const MAX_ARTICLES_PER_RUN = parseInt(process.env.CRON_PIPELINE_MAX_ARTICLES || "10", 10);
const PUBLISH_THRESHOLD = parseInt(process.env.CRON_PIPELINE_PUBLISH_THRESHOLD || "60", 10);
const REVIEW_THRESHOLD = parseInt(process.env.CRON_PIPELINE_REVIEW_THRESHOLD || "40", 10);
const MAX_ARTICLE_AGE_DAYS = parseInt(process.env.CRON_PIPELINE_MAX_ARTICLE_AGE_DAYS || "30", 10);
const NON_NEWS_TITLE_KEYWORDS = ["coupon", "promo code", "discount code", "% off", "deal", "sale"];

function generateSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .substring(0, 80)
    .replace(/^-|-$/g, "");

  const suffix = Math.random().toString(36).substring(2, 6);
  return `${base}-${suffix}`;
}

function calculateOverallScore(scores: AIAnalysisResult["scores"]): number {
  return scores.importance * 0.4 + scores.novelty * 0.2 + scores.trend * 0.2 + scores.recency * 0.2;
}

// 根据分数自动设置状态
function determineSignalStatus(score: number): SignalStatus {
  if (score >= PUBLISH_THRESHOLD) {
    return "published";
  } else if (score >= REVIEW_THRESHOLD) {
    return "pending_review";
  } else {
    return "draft"; // 隐藏
  }
}

// 处理单个文章的 AI 分析
async function processArticle(
  articleId: string
): Promise<{ success: boolean; signalId?: string; error?: string }> {
  const article = await prisma.article.findUnique({
    where: { id: articleId },
    include: { source: true },
  });

  if (!article) {
    return { success: false, error: "Article not found" };
  }

  if (article.status !== "pending") {
    return { success: false, error: `Article status is ${article.status}, expected pending` };
  }

  try {
    // 调用 AI 分析
    const { result, modelUsed, inputTokens, outputTokens } = await analyzeArticle(
      article.title,
      article.source.name,
      article.url
    );

    const overallScore = calculateOverallScore(result.scores);
    const slug = generateSlug(article.title);
    const status = determineSignalStatus(overallScore);

    // 创建 Signal
    const signal = await prisma.signal.create({
      data: {
        articleId: article.id,
        slug,
        category: result.category as SignalCategory,
        summary: result.summary.substring(0, 500),
        whyItMatters: result.why_it_matters,
        tags: result.tags,
        entities: result.entities,
        importanceScore: result.scores.importance,
        noveltyScore: result.scores.novelty,
        trendScore: result.scores.trend,
        recencyScore: result.scores.recency,
        overallScore,
        status,
      },
    });

    // 关联 Topic
    const topicMatches = await mapEntitiesToTopics(result.entities, result.tags);
    await createTopicMappings(signal.id, topicMatches);

    // 关联 Trend
    const trendMatches = await mapEntitiesToTrends(result.entities, result.tags);
    await createTrendMappings(signal.id, trendMatches);

    try {
      await syncArticleEntities({
        articleId: article.id,
        summary: result.summary,
        entities: result.entities,
      });
    } catch (graphError) {
      console.error("[Cron Pipeline] Entity sync failed:", graphError);
    }

    // 更新文章状态
    await prisma.article.update({
      where: { id: article.id },
      data: { status: "processed" },
    });

    // 记录处理日志
    await prisma.aiPipelineLog.create({
      data: {
        articleId: article.id,
        status: "completed",
        modelUsed,
        inputTokens,
        outputTokens,
        durationMs: 0,
      },
    });

    return { success: true, signalId: signal.id };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    // 更新文章状态为失败
    await prisma.article.update({
      where: { id: article.id },
      data: { status: "failed", errorMessage },
    });

    // 记录失败日志
    await prisma.aiPipelineLog.create({
      data: {
        articleId: article.id,
        status: "failed",
        errorMessage,
        durationMs: 0,
      },
    });

    return { success: false, error: errorMessage };
  }
}

export async function GET(request: Request) {
  // 安全检查：只在 Vercel 环境中允许 cron 触发
  if (!isCronRequest(request)) {
    // 开发环境下也允许调用
    if (process.env.NODE_ENV === "development" && process.env.ALLOW_CRON === "true") {
      console.log("[Cron Pipeline] Development mode - allowing cron execution");
    } else {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const minPublishedAt = new Date(Date.now() - MAX_ARTICLE_AGE_DAYS * 24 * 60 * 60 * 1000);

    // 获取所有 pending 状态的 articles
    const pendingArticles = await prisma.article.findMany({
      where: {
        status: "pending",
        publishedAt: { gte: minPublishedAt },
        NOT: NON_NEWS_TITLE_KEYWORDS.map((keyword) => ({
          title: { contains: keyword, mode: "insensitive" },
        })),
      },
      include: { source: { select: { name: true } } },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: MAX_ARTICLES_PER_RUN, // 可通过环境变量配置，默认 10 篇/次
    });

    console.log(
      `[Cron Pipeline] Found ${pendingArticles.length} pending articles, processing max ${MAX_ARTICLES_PER_RUN}`
    );

    const results = [];
    let successCount = 0;
    let failCount = 0;
    let skipCount = 0;

    for (const article of pendingArticles) {
      // 检查是否已有 Signal（防止重复处理）
      const existingSignal = await prisma.signal.findUnique({
        where: { articleId: article.id },
      });

      if (existingSignal) {
        // 如果已有 Signal，直接跳过
        await prisma.article.update({
          where: { id: article.id },
          data: { status: "processed" },
        });
        skipCount++;
        continue;
      }

      const result = await processArticle(article.id);
      if (result.success) {
        successCount++;
      } else {
        failCount++;
      }
      results.push({
        articleId: article.id,
        title: article.title.substring(0, 50),
        ...result,
      });
    }

    // 统计剩余待处理数量
    const remainingPending = await prisma.article.count({
      where: {
        status: "pending",
        publishedAt: { gte: minPublishedAt },
        NOT: NON_NEWS_TITLE_KEYWORDS.map((keyword) => ({
          title: { contains: keyword, mode: "insensitive" },
        })),
      },
    });

    if (successCount > 0) {
      await cacheInvalidateFeed();
    }

    const daily = await generateDailyDigest();

    return NextResponse.json({
      success: true,
      processed: results.length,
      successCount,
      failCount,
      skipCount,
      remainingPending,
      maxPerRun: MAX_ARTICLES_PER_RUN,
      maxArticleAgeDays: MAX_ARTICLE_AGE_DAYS,
      daily: { created: daily.created, id: daily.digest?.id || null },
      results,
    });
  } catch (error) {
    console.error("[Cron Pipeline] Error:", error);
    return NextResponse.json(
      {
        error: "Pipeline cron failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
