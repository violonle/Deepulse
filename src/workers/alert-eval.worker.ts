import { Worker } from "bullmq";
import { evaluateAlertRules } from "@/lib/alerts";
import { prisma } from "@/lib/prisma";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

async function processAlertEvaluation() {
  console.log("[Alerts] Evaluating alert rules...");

  const results = await evaluateAlertRules();

  let totalSignals = 0;
  let totalReports = 0;

  for (const result of results) {
    totalSignals += result.signalMatches.length;
    totalReports += result.reportMatches.length;
  }

  const pendingDeliveries = await prisma.alertDelivery.count({
    where: { status: "pending" },
  });

  console.log(
    `[Alerts] ${results.length} rules evaluated, ${totalSignals} signal matches, ${totalReports} report matches, ${pendingDeliveries} pending deliveries`
  );

  return {
    rulesEvaluated: results.length,
    signalMatches: totalSignals,
    reportMatches: totalReports,
    pendingDeliveries,
  };
}

const worker = new Worker("alert-evaluate", processAlertEvaluation, {
  connection: { url: redisUrl },
  concurrency: 1,
});

worker.on("completed", (job) => {
  if (job.returnvalue) {
    console.log(
      `[Alerts] Complete: ${job.returnvalue.rulesEvaluated} rules, ${job.returnvalue.pendingDeliveries} deliveries pending`
    );
  }
});

worker.on("failed", (job, err) => {
  console.error(`[Alerts] Job ${job?.id} failed:`, err.message);
});

console.log("[Alerts] Worker started");

export { worker as alertWorker };
