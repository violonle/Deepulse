async function startWorker() {
  console.log("Starting RSS fetch worker...");

  const { rssFetchWorker } = await import("./rss-fetch.worker");

  process.on("SIGTERM", async () => {
    console.log("Shutting down worker...");
    await rssFetchWorker.close();
    process.exit(0);
  });

  process.on("SIGINT", async () => {
    console.log("Shutting down worker...");
    await rssFetchWorker.close();
    process.exit(0);
  });
}

startWorker();
