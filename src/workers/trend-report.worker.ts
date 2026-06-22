import { Worker, Job } from "bullmq";
import { generateTrendReport, generateAllActiveTrendReports } from "@/lib/reports";
import { TrendReportPeriod } from "@prisma/client";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

interface TrendReportJobData {
  trendId?: string;
  period: TrendReportPeriod;
}

async function processTrendReport(job: Job<TrendReportJobData>) {
  const { trendId, period } = job.data;

  console.log(
    `[TrendReport] Generating ${period} report${trendId ? ` for ${trendId}` : " for all trends"}...`
  );

  if (trendId) {
    const result = await generateTrendReport(trendId, period);
    console.log(`[TrendReport] ${result.trendName}: ${result.signalCount} signals`);
    return { trendId: result.trendId, signalCount: result.signalCount, count: 1 };
  }

  const results = await generateAllActiveTrendReports(period);
  console.log(`[TrendReport] Generated ${results.length} reports`);
  return {
    trendId: null,
    signalCount: results.reduce((sum, r) => sum + r.signalCount, 0),
    count: results.length,
  };
}

const worker = new Worker<TrendReportJobData>("trend-report", processTrendReport, {
  connection: { url: redisUrl },
  concurrency: 1,
});

worker.on("completed", (job) => {
  if (job.returnvalue) {
    console.log(
      `[TrendReport] Complete: ${job.returnvalue.count} reports, ${job.returnvalue.signalCount} signals`
    );
  }
});

worker.on("failed", (job, err) => {
  console.error(`[TrendReport] Job ${job?.id} failed:`, err.message);
});

console.log("[TrendReport] Worker started");

export { worker as trendReportWorker };
