import { Worker } from "bullmq";
import { recalculateScores, recalculateTrendMomentum, invalidateFeedCaches } from "@/lib/ranking";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

async function processRecalculate() {
  console.log("[Ranking] Starting score recalculation...");
  const result = await recalculateScores();
  console.log(`[Ranking] Updated ${result.updated}/${result.total} signals`);

  console.log("[Ranking] Recalculating trend momentum...");
  const momentum = await recalculateTrendMomentum();
  console.log(`[Ranking] Updated momentum for ${momentum.updated}/${momentum.total} trends`);

  await invalidateFeedCaches();
  return { ...result, trendsUpdated: momentum.updated };
}

const worker = new Worker("signal-score", processRecalculate, {
  connection: { url: redisUrl },
  concurrency: 1,
});

worker.on("completed", (job) => {
  if (job.returnvalue) {
    console.log(`[Ranking] Recalculation complete: ${job.returnvalue.updated} signals updated`);
  }
});

worker.on("failed", (job, err) => {
  console.error(`[Ranking] Job ${job?.id} failed:`, err.message);
});

console.log("[Ranking] Worker started");

export { worker as rankingWorker };
