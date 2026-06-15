import { Worker } from "bullmq";
import { prisma } from "@/lib/prisma";
import { calculateInterestVector } from "@/lib/personalization";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

async function processRecalculate() {
  console.log("[Interest] Starting interest recalculation...");

  const users = await prisma.user.findMany({
    where: {
      userEvents: { some: {} },
    },
    select: { id: true },
    distinct: ["id"],
  });

  let updated = 0;
  for (const user of users) {
    try {
      await calculateInterestVector(user.id);
      updated++;
    } catch (err) {
      console.error(`[Interest] Failed for user ${user.id}:`, err);
    }
  }

  console.log(`[Interest] Recalculated interests for ${updated}/${users.length} users`);
  return { updated, total: users.length };
}

const worker = new Worker("interest-calculate", processRecalculate, {
  connection: { url: redisUrl },
  concurrency: 1,
});

worker.on("completed", (job) => {
  if (job.returnvalue) {
    console.log(`[Interest] Complete: ${job.returnvalue.updated}/${job.returnvalue.total} users`);
  }
});

worker.on("failed", (job, err) => {
  console.error(`[Interest] Job ${job?.id} failed:`, err.message);
});

console.log("[Interest] Worker started");

export { worker as interestWorker };
