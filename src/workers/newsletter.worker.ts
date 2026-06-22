import { Worker, Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import {
  generateDailyBrief,
  generateWeeklyRoundup,
  generateCategoryNewsletter,
  generatePersonalizedNewsletter,
} from "@/lib/newsletter";
import { createPost, publishPost } from "@/lib/beehiiv";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

type NewsletterType =
  | "daily_brief"
  | "weekly_roundup"
  | "ai_daily"
  | "ev_daily"
  | "energy_weekly"
  | "semiconductor_weekly"
  | "space_weekly"
  | "personalized";

interface NewsletterJobData {
  type: NewsletterType;
  userId?: string;
  premiumUserIds?: string[];
}

async function processNewsletter(job: Job<NewsletterJobData>) {
  const { type, premiumUserIds } = job.data;

  console.log(`[Newsletter] Generating ${type}...`);

  let result: { subject: string; html: string; signalCount: number };

  switch (type) {
    case "daily_brief":
      result = await generateDailyBrief();
      break;
    case "weekly_roundup":
      result = await generateWeeklyRoundup();
      break;
    case "ai_daily":
      result = await generateCategoryNewsletter("ai");
      break;
    case "ev_daily":
      result = await generateCategoryNewsletter("ev");
      break;
    case "energy_weekly":
      result = await generateCategoryNewsletter("energy");
      break;
    case "semiconductor_weekly":
      result = await generateCategoryNewsletter("semiconductors");
      break;
    case "space_weekly":
      result = await generateCategoryNewsletter("space");
      break;
    case "personalized":
      if (!job.data.userId) {
        throw new Error("Personalized newsletter requires userId");
      }
      result = await generatePersonalizedNewsletter(job.data.userId);
      break;
    default:
      throw new Error(`Unknown newsletter type: ${type}`);
  }

  const recipientCount = premiumUserIds?.length || 0;

  const newsletter = await prisma.newsletter.create({
    data: {
      name: result.subject,
      type: type as never,
      status: "draft",
      contentHtml: result.html,
      recipientCount,
    },
  });

  const beehiivConfigured = !!(process.env.BEEHIIV_API_KEY && process.env.BEEHIIV_PUBLICATION_ID);

  if (!beehiivConfigured) {
    console.log(`[Newsletter] ${type} generated (mock mode - Beehiiv not configured)`);
    console.log(`[Newsletter] Subject: ${result.subject}`);
    console.log(`[Newsletter] Content length: ${result.html.length} chars`);

    return {
      newsletterId: newsletter.id,
      status: "skipped",
      signalCount: result.signalCount,
      recipientCount,
      mock: true,
    };
  }

  try {
    const post = await createPost(result.subject, result.html);
    await publishPost(post.id);

    await prisma.newsletter.update({
      where: { id: newsletter.id },
      data: {
        status: "sent",
        beehiivCampaignId: post.id,
        sentAt: new Date(),
        recipientCount,
      },
    });

    console.log(
      `[Newsletter] ${type} sent: ${result.signalCount} signals, ${recipientCount} recipients`
    );
    return {
      newsletterId: newsletter.id,
      status: "sent",
      signalCount: result.signalCount,
      recipientCount,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    await prisma.newsletter.update({
      where: { id: newsletter.id },
      data: { status: "failed" },
    });

    await prisma.errorLog.create({
      data: {
        source: "newsletter",
        level: "error",
        message: `Newsletter ${type} failed: ${errorMessage}`,
        metadata: { newsletterId: newsletter.id, type },
      },
    });

    throw error;
  }
}

const worker = new Worker<NewsletterJobData>("newsletter-generate", processNewsletter, {
  connection: { url: redisUrl },
  concurrency: 1,
});

worker.on("completed", (job) => {
  if (job.returnvalue) {
    console.log(`[Newsletter] ${job.data.type} complete: ${job.returnvalue.signalCount} signals`);
  }
});

worker.on("failed", (job, err) => {
  console.error(`[Newsletter] Job ${job?.id} failed:`, err.message);
});

console.log("[Newsletter] Worker started");

export { worker as newsletterWorker };
