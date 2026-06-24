import { prisma } from "@/lib/prisma";
import { FeedTabs } from "@/components/feed/FeedTabs";
import { SignalList } from "@/components/signal/SignalList";
import { cacheGet, cacheSet } from "@/lib/cache";
import { Prisma } from "@prisma/client";
import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";

export const dynamic = "force-dynamic";

type SignalWithArticleSummary = Prisma.SignalGetPayload<{
  select: {
    id: true;
    slug: true;
    category: true;
    summary: true;
    overallScore: true;
    tags: true;
    article: {
      select: { title: true; publishedAt: true; source: { select: { name: true } } };
    };
  };
}>;

async function getLatestSignals() {
  const cacheKey = "feed:latest";
  const cached = await cacheGet<SignalWithArticleSummary[]>(cacheKey);
  if (cached) return cached;

  const result = (await prisma.signal.findMany({
    where: { status: "published" },
    select: {
      id: true,
      slug: true,
      category: true,
      summary: true,
      overallScore: true,
      tags: true,
      article: {
        select: {
          title: true,
          publishedAt: true,
          source: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  })) as SignalWithArticleSummary[];

  await cacheSet(cacheKey, result);
  return result;
}

export default async function LatestPage() {
  const signals = await getLatestSignals();

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Feed Order">
            Latest signals are ordered by processing time so the newest analyzed items surface
            first.
          </RailSection>
          <RailSection title="Coverage">
            This page uses the existing RSS ingestion and AI signal pipeline. It does not republish
            full article content.
          </RailSection>
        </InfoRail>
      }
    >
      <div className="mx-auto max-w-4xl">
        <PageHeader
          eyebrow="Latest"
          title="Latest Signals"
          description="A chronological view of newly processed signals from the current news pipeline."
          actions={<FeedTabs />}
        />
        <div className="mt-8">
          <SignalList signals={signals as never} />
        </div>
      </div>
    </AppShell>
  );
}
