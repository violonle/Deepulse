import { prisma } from "@/lib/prisma";
import { matchesWatchlistSignal } from "@/lib/alerts";

export async function matchWatchlistSignals() {
  const recentSignals = await prisma.signal.findMany({
    where: {
      createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) },
    },
    select: {
      id: true,
      slug: true,
      tags: true,
      entities: true,
      summary: true,
      article: { select: { title: true } },
    },
  });

  const watchlistItems = await prisma.watchlist.findMany({
    where: { notifyEmail: true },
    select: { id: true, keyword: true, type: true, userId: true },
  });

  const matches: { watchlistId: string; signalId: string; keyword: string }[] = [];

  for (const signal of recentSignals) {
    for (const item of watchlistItems) {
      if (matchesWatchlistSignal(item, signal)) {
        matches.push({
          watchlistId: item.id,
          signalId: signal.id,
          keyword: item.keyword,
        });
      }
    }
  }

  return matches;
}
