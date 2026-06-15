import { Worker, Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import { analyzeArticle, type AIAnalysisResult } from "@/lib/ai-pipeline";
import {
  mapEntitiesToTopics,
  mapEntitiesToTrends,
  createTopicMappings,
  createTrendMappings,
} from "@/lib/entity-mapper";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

type SignalCategory =
  | "ai"
  | "ev"
  | "energy"
  | "climate_tech"
  | "robotics"
  | "semiconductors"
  | "space";

interface ArticleProcessJobData {
  articleId: string;
}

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

async function processArticle(job: Job<ArticleProcessJobData>) {
  const { articleId } = job.data;

  const article = await prisma.article.findUnique({
    where: { id: articleId },
    include: { source: true },
  });

  if (!article) {
    throw new Error(`Article not found: ${articleId}`);
  }

  if (article.status !== "pending") {
    return { skipped: true, reason: `status is ${article.status}` };
  }

  await prisma.article.update({
    where: { id: articleId },
    data: { status: "processed" },
  });

  const startTime = Date.now();

  try {
    const { result, modelUsed, inputTokens, outputTokens } = await analyzeArticle(
      article.title,
      article.source.name,
      article.url
    );

    const overallScore = calculateOverallScore(result.scores);
    const slug = generateSlug(article.title);

    const signal = await prisma.signal.create({
      data: {
        articleId,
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
      },
    });

    const topicMatches = await mapEntitiesToTopics(result.entities, result.tags);
    await createTopicMappings(signal.id, topicMatches);

    const trendMatches = await mapEntitiesToTrends(result.entities, result.tags);
    await createTrendMappings(signal.id, trendMatches);

    const durationMs = Date.now() - startTime;

    await prisma.aiPipelineLog.create({
      data: {
        articleId,
        status: "completed",
        modelUsed,
        inputTokens,
        outputTokens,
        durationMs,
      },
    });

    return {
      signalId: signal.id,
      slug: signal.slug,
      category: signal.category,
      overallScore: signal.overallScore,
      modelUsed,
      durationMs,
      topics: topicMatches.length,
      trends: trendMatches.length,
    };
  } catch (error) {
    const durationMs = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    await prisma.article.update({
      where: { id: articleId },
      data: { status: "failed", errorMessage },
    });

    await prisma.aiPipelineLog.create({
      data: {
        articleId,
        status: "failed",
        errorMessage,
        durationMs,
      },
    });

    throw error;
  }
}

const worker = new Worker<ArticleProcessJobData>("article-process", processArticle, {
  connection: { url: redisUrl },
  concurrency: 3,
  limiter: {
    max: 10,
    duration: 60000,
  },
});

worker.on("completed", (job) => {
  if (job.returnvalue && !job.returnvalue.skipped) {
    const r = job.returnvalue;
    console.log(
      `[AI] ${r.slug} (${r.category}) score=${r.overallScore.toFixed(1)} ` +
        `topics=${r.topics} trends=${r.trends} model=${r.modelUsed} ${r.durationMs}ms`
    );
  }
});

worker.on("failed", (job, err) => {
  console.error(`[AI] Job ${job?.id} failed:`, err.message);
});

console.log("[AI] Worker started");

export { worker as aiPipelineWorker };
