import { Worker, Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import { fetchRSSFeed, generateContentHash } from "@/lib/rss-fetcher";
import { articleProcessQueue } from "@/lib/queues";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

interface RssFetchJobData {
  sourceId: string;
}

async function processRssFetch(job: Job<RssFetchJobData>) {
  const { sourceId } = job.data;

  const source = await prisma.source.findUnique({
    where: { id: sourceId },
  });

  if (!source) {
    throw new Error(`Source not found: ${sourceId}`);
  }

  if (!source.active) {
    return { skipped: true, reason: "source inactive" };
  }

  const startTime = Date.now();
  let articlesFound = 0;
  let articlesNew = 0;

  try {
    const { articles, durationMs } = await fetchRSSFeed(source.rssUrl, sourceId);
    articlesFound = articles.length;

    for (const article of articles) {
      const contentHash = generateContentHash(article.title);

      const existing = await prisma.article.findFirst({
        where: {
          OR: [{ url: article.url }, { contentHash }],
        },
      });

      if (existing) {
        continue;
      }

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
    }

    await prisma.source.update({
      where: { id: sourceId },
      data: { lastFetchedAt: new Date() },
    });

    await prisma.rssFetchLog.create({
      data: {
        sourceId,
        status: "success",
        articlesFound,
        articlesNew,
        durationMs,
      },
    });

    if (articlesNew > 0) {
      const newArticles = await prisma.article.findMany({
        where: { sourceId, status: "pending" },
        select: { id: true },
      });

      for (const article of newArticles) {
        await articleProcessQueue.add("process-article", {
          articleId: article.id,
        });
      }
    }

    return {
      source: source.name,
      articlesFound,
      articlesNew,
      durationMs,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    await prisma.rssFetchLog.create({
      data: {
        sourceId,
        status: "failed",
        articlesFound,
        articlesNew,
        durationMs: Date.now() - startTime,
        errorMessage,
      },
    });

    await prisma.source.update({
      where: { id: sourceId },
      data: {
        lastFetchedAt: new Date(),
      },
    });

    const recentFailures = await prisma.rssFetchLog.count({
      where: {
        sourceId,
        status: "failed",
        createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) },
      },
    });

    if (recentFailures >= 3) {
      await prisma.errorLog.create({
        data: {
          source: "rss-fetch",
          level: "error",
          message: `RSS source "${source.name}" has failed ${recentFailures} times in the last hour`,
          metadata: { sourceId, rssUrl: source.rssUrl, errorMessage },
        },
      });
    }

    throw error;
  }
}

const worker = new Worker<RssFetchJobData>("rss-fetch", processRssFetch, {
  connection: { url: redisUrl },
  concurrency: 5,
  limiter: {
    max: 20,
    duration: 60000,
  },
});

worker.on("completed", (job) => {
  if (job.returnvalue && !job.returnvalue.skipped) {
    console.log(
      `[RSS] ${job.returnvalue.source}: ${job.returnvalue.articlesNew} new / ${job.returnvalue.articlesFound} total (${job.returnvalue.durationMs}ms)`
    );
  }
});

worker.on("failed", (job, err) => {
  console.error(`[RSS] Job ${job?.id} failed:`, err.message);
});

console.log("[RSS] Worker started");

export { worker as rssFetchWorker };
