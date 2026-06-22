import { prisma } from "@/lib/prisma";
import { newsletterQueue } from "@/lib/queues";

type PremiumNewsletterType =
  | "ai_daily"
  | "ev_daily"
  | "energy_weekly"
  | "semiconductor_weekly"
  | "space_weekly";

const DAILY_PREMIUM_NEWSLETTERS: PremiumNewsletterType[] = ["ai_daily", "ev_daily"];
const WEEKLY_PREMIUM_NEWSLETTERS: PremiumNewsletterType[] = [
  "energy_weekly",
  "semiconductor_weekly",
  "space_weekly",
];

export async function getPremiumUserIds(): Promise<string[]> {
  const users = await prisma.user.findMany({
    where: {
      plan: { in: ["premium", "pro", "intelligence"] },
    },
    select: { id: true },
  });
  return users.map((u) => u.id);
}

export async function schedulePremiumNewsletters(
  types: PremiumNewsletterType[]
): Promise<{ scheduled: number; skipped: number }> {
  const premiumUserIds = await getPremiumUserIds();

  if (premiumUserIds.length === 0) {
    console.log("[Newsletter Scheduler] No premium users found, skipping");
    return { scheduled: 0, skipped: 0 };
  }

  let scheduled = 0;
  let skipped = 0;

  for (const type of types) {
    const existingJobs = await newsletterQueue.getJobs(["waiting", "active", "delayed"]);
    const alreadyQueued = existingJobs.some((job) => job.data.type === type && !job.data.userId);

    if (alreadyQueued) {
      console.log(`[Newsletter Scheduler] ${type} already queued, skipping`);
      skipped++;
      continue;
    }

    await newsletterQueue.add(
      `premium-${type}`,
      { type, premiumUserIds },
      {
        jobId: `newsletter-premium-${type}-${Date.now()}`,
      }
    );
    scheduled++;
    console.log(`[Newsletter Scheduler] Queued ${type} for ${premiumUserIds.length} users`);
  }

  return { scheduled, skipped };
}

export async function scheduleDailyPremiumNewsletters() {
  console.log("[Newsletter Scheduler] Scheduling daily premium newsletters...");
  return schedulePremiumNewsletters(DAILY_PREMIUM_NEWSLETTERS);
}

export async function scheduleWeeklyPremiumNewsletters() {
  console.log("[Newsletter Scheduler] Scheduling weekly premium newsletters...");
  return schedulePremiumNewsletters(WEEKLY_PREMIUM_NEWSLETTERS);
}

export async function triggerNewsletter(
  type: PremiumNewsletterType | "daily_brief" | "weekly_roundup" | "personalized",
  userId?: string
): Promise<{ jobId: string }> {
  if (type === "personalized" && !userId) {
    throw new Error("Personalized newsletter requires userId");
  }

  const job = await newsletterQueue.add(
    `trigger-${type}`,
    { type, userId },
    {
      jobId: `newsletter-trigger-${type}-${Date.now()}`,
    }
  );

  console.log(`[Newsletter Scheduler] Triggered ${type}${userId ? ` for user ${userId}` : ""}`);
  return { jobId: job.id! };
}

export async function getNewsletterQueueStatus() {
  const [waiting, active, completed, failed] = await Promise.all([
    newsletterQueue.getJobs(["waiting"]),
    newsletterQueue.getJobs(["active"]),
    newsletterQueue.getJobs(["completed"]),
    newsletterQueue.getJobs(["failed"]),
  ]);

  return {
    waiting: waiting.length,
    active: active.length,
    completed: completed.length,
    failed: failed.length,
  };
}
