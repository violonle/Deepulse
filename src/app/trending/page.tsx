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

async function getTrendingSignals() {
  const cacheKey = "feed:trending";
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
    orderBy: [{ trendScore: "desc" }, { createdAt: "desc" }],
    take: 50,
  })) as SignalWithArticleSummary[];

  await cacheSet(cacheKey, result);
  return result;
}

export default async function TrendingPage() {
  const signals = await getTrendingSignals();

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Trend Signal">
            Trending ranks by `trendScore` first, then recency. It reflects the existing scoring
            model rather than a separate prediction system.
          </RailSection>
          <RailSection title="Reading Cue">
            Use this page when you want momentum. Use Latest when you want time order, and Briefing
            when you want overall importance.
          </RailSection>
        </InfoRail>
      }
    >
      <div className="mx-auto max-w-4xl">
        <PageHeader
          eyebrow="Radar"
          title="Trending Signals"
          description="Signals with the strongest current momentum across categories and topics."
          actions={<FeedTabs />}
        />
        <div className="mt-8">
          <SignalList signals={signals as never} />
        </div>
      </div>
    </AppShell>
  );
}
