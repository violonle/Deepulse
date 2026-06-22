import { scheduleRssFetches } from "@/lib/rss-scheduler";

const RSS_CRON_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

let rssCronTimer: ReturnType<typeof setInterval> | null = null;

async function runRssCycle() {
  try {
    const result = await scheduleRssFetches();
    console.log(`[RSS Cron] Scheduled fetches for ${result.scheduled} sources`);
  } catch (error) {
    console.error("[RSS Cron] Scheduling failed:", error);
  }
}

export function startRssCron() {
  if (rssCronTimer) {
    console.log("[RSS Cron] Already running");
    return;
  }

  console.log("[RSS Cron] Starting RSS fetch scheduler (every 10 minutes)");

  // Run immediately on start
  runRssCycle();

  rssCronTimer = setInterval(runRssCycle, RSS_CRON_INTERVAL_MS);
}

export function stopRssCron() {
  if (rssCronTimer) {
    clearInterval(rssCronTimer);
    rssCronTimer = null;
    console.log("[RSS Cron] Stopped");
  }
}
