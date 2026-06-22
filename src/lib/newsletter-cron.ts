import {
  scheduleDailyPremiumNewsletters,
  scheduleWeeklyPremiumNewsletters,
  triggerNewsletter,
} from "@/lib/newsletter-scheduler";

const CRON_INTERVAL_MS = 60 * 60 * 1000;

function isDailyTriggerTime(): boolean {
  const now = new Date();
  return now.getHours() === 8 && now.getMinutes() < 5;
}

function isWeeklyTriggerDay(): boolean {
  const now = new Date();
  return now.getDay() === 1 && now.getHours() === 9 && now.getMinutes() < 5;
}

let lastDailyTrigger = "";
let lastWeeklyTrigger = "";

async function checkAndTriggerNewsletters() {
  const now = new Date();
  const dateKey = now.toISOString().split("T")[0];

  if (isDailyTriggerTime() && lastDailyTrigger !== dateKey) {
    console.log(`[Newsletter Cron] Daily trigger at ${now.toISOString()}`);
    lastDailyTrigger = dateKey;
    try {
      await triggerNewsletter("daily_brief");
      await scheduleDailyPremiumNewsletters();
    } catch (error) {
      console.error("[Newsletter Cron] Daily trigger failed:", error);
    }
  }

  if (isWeeklyTriggerDay() && lastWeeklyTrigger !== dateKey) {
    console.log(`[Newsletter Cron] Weekly trigger at ${now.toISOString()}`);
    lastWeeklyTrigger = dateKey;
    try {
      await triggerNewsletter("weekly_roundup");
      await scheduleWeeklyPremiumNewsletters();
    } catch (error) {
      console.error("[Newsletter Cron] Weekly trigger failed:", error);
    }
  }
}

let cronTimer: ReturnType<typeof setInterval> | null = null;

export function startNewsletterCron() {
  if (cronTimer) {
    console.log("[Newsletter Cron] Already running");
    return;
  }

  console.log("[Newsletter Cron] Starting newsletter cron scheduler");
  console.log("[Newsletter Cron] Daily Premium (AI + EV) at 08:00 UTC");
  console.log("[Newsletter Cron] Weekly Premium (Energy + Semi + Space) on Monday 09:00 UTC");

  cronTimer = setInterval(checkAndTriggerNewsletters, CRON_INTERVAL_MS);

  checkAndTriggerNewsletters().catch((err) => {
    console.error("[Newsletter Cron] Initial check failed:", err);
  });
}

export function stopNewsletterCron() {
  if (cronTimer) {
    clearInterval(cronTimer);
    cronTimer = null;
    console.log("[Newsletter Cron] Stopped");
  }
}
