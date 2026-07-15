import { prisma } from "@/lib/prisma";
import { cacheInvalidate } from "@/lib/cache";

type BuildThreadsOptions = {
  limit?: number;
  force?: boolean;
};

const DEFAULT_THREAD_LIMIT = 30;
const MAX_ENTITY_SCAN = 120;

function normalizeLimit(limit?: number) {
  if (!Number.isFinite(limit)) return DEFAULT_THREAD_LIMIT;
  return Math.max(1, Math.min(Math.trunc(limit || DEFAULT_THREAD_LIMIT), 100));
}

function buildSummary(entityName: string, signalCount: number) {
  return `${signalCount} related signals tracking how the ${entityName} story has developed over time.`;
}

export async function buildNewsThreads(options: BuildThreadsOptions = {}) {
  const limit = normalizeLimit(options.limit);

  if (options.force) {
    await prisma.newsThread.deleteMany({});
  }

  const entities = await prisma.entity.findMany({
    include: {
      mentions: {
        include: {
          article: {
            include: {
              signal: {
                select: {
                  id: true,
                  tags: true,
                  overallScore: true,
                  article: { select: { publishedAt: true } },
                },
              },
            },
          },
        },
      },
    },
    orderBy: [{ mentions: { _count: "desc" } }, { createdAt: "desc" }],
    take: MAX_ENTITY_SCAN,
  });

  let threadCount = 0;
  let threadSignalCount = 0;

  for (const entity of entities) {
    if (threadCount >= limit) break;

    const signalMap = new Map<
      string,
      { id: string; tags: unknown; overallScore: number; publishedAt: Date }
    >();

    for (const mention of entity.mentions) {
      const signal = mention.article.signal;
      if (!signal) continue;
      signalMap.set(signal.id, {
        id: signal.id,
        tags: signal.tags,
        overallScore: signal.overallScore,
        publishedAt: signal.article.publishedAt,
      });
    }

    const signals = Array.from(signalMap.values()).sort(
      (left, right) => left.publishedAt.getTime() - right.publishedAt.getTime()
    );
    if (signals.length < 2) continue;

    const keywords = [
      entity.name,
      entity.type,
      ...signals
        .flatMap((signal) => (Array.isArray(signal.tags) ? signal.tags : []))
        .filter((tag): tag is string => typeof tag === "string")
        .slice(0, 8),
    ];

    const existing = await prisma.newsThread.findFirst({
      where: { topic: entity.name },
      select: { id: true },
    });
    const data = {
      summary: buildSummary(entity.name, signals.length),
      keywords,
      signalCount: signals.length,
      updatedAt: new Date(),
    };
    const thread = existing
      ? await prisma.newsThread.update({ where: { id: existing.id }, data })
      : await prisma.newsThread.create({ data: { topic: entity.name, ...data } });

    await prisma.threadSignal.deleteMany({ where: { threadId: thread.id } });
    await prisma.threadSignal.createMany({
      data: signals.map((signal, index) => ({
        threadId: thread.id,
        signalId: signal.id,
        orderIndex: index,
        relevance: Math.min(1, 0.5 + Math.min(signal.overallScore, 100) / 200),
      })),
    });

    threadCount += 1;
    threadSignalCount += signals.length;
  }

  await cacheInvalidate("feed:threads");
  await cacheInvalidate("thread:*");
  return { threadCount, threadSignalCount };
}
