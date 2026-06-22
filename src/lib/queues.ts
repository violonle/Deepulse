import { Queue } from "bullmq";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

function getRedisConnection() {
  return { connection: { url: redisUrl } };
}

export const rssFetchQueue = new Queue("rss-fetch", {
  ...getRedisConnection(),
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 50 },
  },
});

export const articleProcessQueue = new Queue("article-process", {
  ...getRedisConnection(),
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 10000,
    },
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 50 },
  },
});

export const newsletterQueue = new Queue("newsletter-generate", {
  ...getRedisConnection(),
  defaultJobOptions: {
    attempts: 2,
    backoff: {
      type: "exponential",
      delay: 30000,
    },
    removeOnComplete: { count: 50 },
    removeOnFail: { count: 20 },
  },
});
