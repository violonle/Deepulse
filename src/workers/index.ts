async function startWorkers() {
  console.log("Starting workers...");

  const { rssFetchWorker } = await import("./rss-fetch.worker");
  const { aiPipelineWorker } = await import("./ai-pipeline.worker");
  const { rankingWorker } = await import("./score-recalc.worker");
  const { newsletterWorker } = await import("./newsletter.worker");
  const { interestWorker } = await import("./interest-calc.worker");
  const { trendReportWorker } = await import("./trend-report.worker");
  const { alertWorker } = await import("./alert-eval.worker");
  const { startNewsletterCron, stopNewsletterCron } = await import("../lib/newsletter-cron");
  const { startRssCron, stopRssCron } = await import("../lib/rss-cron");

  const workers = [
    rssFetchWorker,
    aiPipelineWorker,
    rankingWorker,
    newsletterWorker,
    interestWorker,
    trendReportWorker,
    alertWorker,
  ];

  startNewsletterCron();
  startRssCron();

  const shutdown = async () => {
    console.log("Shutting down workers...");
    stopNewsletterCron();
    stopRssCron();
    await Promise.all(workers.map((w) => w.close()));
    process.exit(0);
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

startWorkers();
