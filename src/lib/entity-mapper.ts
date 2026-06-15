import { prisma } from "@/lib/prisma";

export async function mapEntitiesToTopics(
  entities: { companies: string[]; technologies: string[] },
  tags: string[]
): Promise<{ topicId: string }[]> {
  const matches: { topicId: string }[] = [];
  const seen = new Set<string>();

  for (const company of entities.companies) {
    const topic = await prisma.topic.findFirst({
      where: { name: { equals: company, mode: "insensitive" } },
    });
    if (topic && !seen.has(topic.id)) {
      matches.push({ topicId: topic.id });
      seen.add(topic.id);
    }
  }

  for (const tech of entities.technologies) {
    const topic = await prisma.topic.findFirst({
      where: { name: { contains: tech, mode: "insensitive" } },
    });
    if (topic && !seen.has(topic.id)) {
      matches.push({ topicId: topic.id });
      seen.add(topic.id);
    }
  }

  for (const tag of tags) {
    const topic = await prisma.topic.findFirst({
      where: { name: { equals: tag, mode: "insensitive" } },
    });
    if (topic && !seen.has(topic.id)) {
      matches.push({ topicId: topic.id });
      seen.add(topic.id);
    }
  }

  return matches;
}

export async function mapEntitiesToTrends(
  entities: { technologies: string[] },
  tags: string[]
): Promise<{ trendId: string }[]> {
  const matches: { trendId: string }[] = [];
  const seen = new Set<string>();

  for (const tech of entities.technologies) {
    const trend = await prisma.trend.findFirst({
      where: { name: { contains: tech, mode: "insensitive" } },
    });
    if (trend && !seen.has(trend.id)) {
      matches.push({ trendId: trend.id });
      seen.add(trend.id);
    }
  }

  for (const tag of tags) {
    const trend = await prisma.trend.findFirst({
      where: { name: { equals: tag, mode: "insensitive" } },
    });
    if (trend && !seen.has(trend.id)) {
      matches.push({ trendId: trend.id });
      seen.add(trend.id);
    }
  }

  return matches;
}

export async function createTopicMappings(signalId: string, topicMatches: { topicId: string }[]) {
  for (const match of topicMatches) {
    await prisma.topicSignal.create({
      data: {
        signalId,
        topicId: match.topicId,
      },
    });

    await prisma.topic.update({
      where: { id: match.topicId },
      data: { signalCount: { increment: 1 } },
    });
  }
}

export async function createTrendMappings(signalId: string, trendMatches: { trendId: string }[]) {
  for (const match of trendMatches) {
    await prisma.trendSignal.create({
      data: {
        signalId,
        trendId: match.trendId,
      },
    });

    await prisma.trend.update({
      where: { id: match.trendId },
      data: { signalCount: { increment: 1 } },
    });
  }
}
