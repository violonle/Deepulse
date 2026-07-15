import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "News Threads - Deepulse",
  description: "Follow connected signals as important technology stories develop over time.",
};

function timeAgo(date: Date | null) {
  if (!date) return "Unknown";
  const hours = Math.floor((Date.now() - date.getTime()) / 36e5);
  if (hours < 1) return "Just updated";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString("en", { month: "short", day: "numeric" });
}

export default async function NewsThreadsPage() {
  const threads = await prisma.newsThread.findMany({
    include: {
      threadSignals: {
        include: {
          signal: {
            select: {
              id: true,
              slug: true,
              article: {
                select: { title: true, publishedAt: true, source: { select: { name: true } } },
              },
            },
          },
        },
        orderBy: { orderIndex: "asc" },
        take: 3,
      },
      _count: { select: { threadSignals: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: 30,
  });

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="How Threads Work">
            Signals mentioning the same entity are ordered as a timeline, making an evolving story
            easier to scan and revisit.
          </RailSection>
          <RailSection title="Graph Connection">
            <Link href="/graph" className="text-[var(--link)]">
              Explore the same entities in News Graph
            </Link>
          </RailSection>
        </InfoRail>
      }
    >
      <div className="mx-auto max-w-4xl">
        <PageHeader
          eyebrow="Continuity"
          title="News Threads"
          description="Follow the sequence behind an important story, from its first signal to its latest turn."
        />

        {threads.length === 0 ? (
          <div className="mt-8 border border-dashed border-[var(--border)] px-6 py-20 text-center text-sm text-[var(--muted)]">
            <p>No news threads have been built yet.</p>
            <p className="mt-2 text-xs">Run thread generation from Admin / Graph.</p>
          </div>
        ) : (
          <div className="mt-8 divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {threads.map((thread) => {
              const keywords = Array.isArray(thread.keywords)
                ? thread.keywords.filter((item): item is string => typeof item === "string")
                : [];
              return (
                <Link
                  key={thread.id}
                  href={`/thread/${thread.id}`}
                  className="block py-5 transition hover:bg-[var(--muted-soft)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold">{thread.topic}</h2>
                      {thread.summary ? (
                        <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                          {thread.summary}
                        </p>
                      ) : null}
                    </div>
                    <span className="shrink-0 border border-[var(--border)] px-2 py-1 text-xs text-[var(--muted)]">
                      {thread._count.threadSignals} signals
                    </span>
                  </div>

                  {keywords.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {keywords.slice(0, 7).map((keyword) => (
                        <span
                          key={keyword}
                          className="border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--muted)]"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  <div className="mt-4 space-y-2">
                    {thread.threadSignals.map((item, index) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 text-sm text-[var(--muted)]"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center bg-[var(--muted-soft)] text-[10px] font-semibold">
                          {index + 1}
                        </span>
                        <span className="min-w-0 flex-1 truncate">{item.signal.article.title}</span>
                        <span className="hidden shrink-0 text-xs sm:block">
                          {item.signal.article.source.name}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 text-xs text-[var(--muted)]">
                    Updated {timeAgo(thread.updatedAt)}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
