import { Worker } from "bullmq";
import { recalculateScores, invalidateFeedCaches } from "@/lib/ranking";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

async function processRecalculate() {
  console.log("[Ranking] Starting score recalculation...");
  const result = await recalculateScores();
  console.log(`[Ranking] Updated ${result.updated}/${result.total} signals`);
  await invalidateFeedCaches();
  return result;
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
