import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";
import { SignalList } from "@/components/signal/SignalList";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const thread = await prisma.newsThread.findUnique({
    where: { id },
    select: { topic: true, summary: true },
  });
  return thread
    ? { title: `${thread.topic} - News Threads`, description: thread.summary || undefined }
    : { title: "Thread not found" };
}

export default async function NewsThreadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const thread = await prisma.newsThread.findUnique({
    where: { id },
    include: {
      threadSignals: {
        include: {
          signal: {
            select: {
              id: true,
              slug: true,
              category: true,
              summary: true,
              overallScore: true,
              tags: true,
              article: {
                select: { title: true, publishedAt: true, source: { select: { name: true } } },
              },
            },
          },
        },
        orderBy: { orderIndex: "asc" },
      },
    },
  });
  if (!thread) notFound();

  const keywords = Array.isArray(thread.keywords)
    ? thread.keywords.filter((item): item is string => typeof item === "string")
    : [];
  const signals = thread.threadSignals.map((item) => item.signal);

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Timeline Size">
            <span className="font-mono text-2xl text-[var(--score)]">{signals.length}</span> signals
          </RailSection>
          {keywords.length > 0 ? (
            <RailSection title="Keywords">
              <div className="flex flex-wrap gap-1.5">
                {keywords.slice(0, 10).map((keyword) => (
                  <span
                    key={keyword}
                    className="border border-[var(--border)] px-2 py-0.5 text-[10px]"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </RailSection>
          ) : null}
          <RailSection title="Ordering">
            Signals are arranged by publication time to preserve the development of the story.
          </RailSection>
        </InfoRail>
      }
    >
      <div className="mx-auto max-w-4xl">
        <Link href="/thread" className="mb-5 inline-block text-sm text-[var(--link)]">
          Back to News Threads
        </Link>
        <PageHeader
          eyebrow="News Thread"
          title={thread.topic}
          description={thread.summary || "A chronological view of the signals shaping this story."}
          meta={
            <div className="text-sm text-[var(--muted)]">
              {signals.length} signals / Updated{" "}
              {thread.updatedAt?.toLocaleDateString("en") || "recently"}
            </div>
          }
        />
        <div className="mt-8">
          <SignalList signals={signals as never} />
        </div>
      </div>
    </AppShell>
  );
}
