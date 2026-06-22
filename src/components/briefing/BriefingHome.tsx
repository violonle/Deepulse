import Link from "next/link";
import { ArrowRight, Bookmark, Search } from "lucide-react";
import { AdBanner } from "@/components/ad/AdBanner";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { NewsletterSubscribe } from "@/components/newsletter/NewsletterSubscribe";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { UserMenu } from "@/components/auth/UserMenu";

type Signal = {
  id: string;
  slug: string;
  category: string;
  summary: string;
  whyItMatters?: unknown;
  tags: unknown;
  overallScore: number;
  importanceScore?: number;
  noveltyScore?: number;
  trendScore?: number;
  recencyScore?: number;
  article: {
    title: string;
    publishedAt: string | Date;
    source: { name: string };
  };
};

type Trend = {
  id: string;
  name: string;
  slug: string;
  momentumScore: number;
  signalCount: number;
};

type Topic = {
  id: string;
  name: string;
  slug: string;
  signalCount: number;
};

type WatchlistItem = {
  id: string;
  type: string;
  keyword: string;
};

const categoryLabels: Record<string, string> = {
  ai: "AI & ML",
  ev: "Electric Mobility",
  energy: "Energy Systems",
  climate_tech: "Climate Tech",
  robotics: "Robotics",
  semiconductors: "Semiconductors",
  space: "Space Systems",
};

const categoryTone: Record<string, string> = {
  ai: "#2f6f61",
  ev: "#607c48",
  energy: "#9a7635",
  climate_tech: "#4d8062",
  robotics: "#6f6595",
  semiconductors: "#a06c42",
  space: "#55739a",
};

function timeAgo(date: string | Date) {
  const published = new Date(date).getTime();
  const hours = Math.floor((Date.now() - published) / 36e5);

  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

function getTags(tags: unknown) {
  return Array.isArray(tags) ? tags.filter((tag): tag is string => typeof tag === "string") : [];
}

function getWhyItMatters(value: unknown) {
  if (
    value &&
    typeof value === "object" &&
    "points" in value &&
    Array.isArray((value as { points?: unknown }).points)
  ) {
    return (value as { points: unknown[] }).points.filter(
      (point): point is string => typeof point === "string"
    );
  }

  return [];
}

function scoreLabel(score: number) {
  if (score >= 85) return "Very high";
  if (score >= 70) return "High";
  if (score >= 50) return "Medium";
  return "Low";
}

function formatDate() {
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());
}

function sourceMix(signals: Signal[]) {
  const counts = new Map<string, number>();
  signals.forEach((signal) => {
    const source = signal.article.source.name;
    counts.set(source, (counts.get(source) ?? 0) + 1);
  });

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, count]) => ({ name, count }));
}

function LeadStory({ signal }: { signal: Signal }) {
  const why = getWhyItMatters(signal.whyItMatters);
  const firstWhy = why[0] ?? signal.summary;
  const secondWhy =
    why[1] ?? `Trend score ${Math.round(signal.trendScore ?? signal.overallScore)}.`;
  const tags = getTags(signal.tags).slice(0, 3);

  return (
    <article className="border-b border-[var(--border)] pb-9">
      <div className="mb-5 flex items-center gap-3 text-xs text-[var(--muted)]">
        <span className="font-semibold tracking-[0.16em] text-[var(--foreground)] uppercase">
          Lead Signal
        </span>
        <span>{categoryLabels[signal.category] ?? signal.category}</span>
        <span>{signal.article.source.name}</span>
        <span>{timeAgo(signal.article.publishedAt)}</span>
      </div>

      <div className="grid gap-8 xl:grid-cols-[1fr_150px]">
        <Link href={`/news/${signal.slug}`} className="group block">
          <h1 className="editorial-headline max-w-3xl text-4xl leading-[1.05] text-[var(--foreground)] transition group-hover:text-[var(--link)] md:text-5xl">
            {signal.article.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--muted)]">{signal.summary}</p>
        </Link>

        <div className="border-l border-[var(--border)] pl-6">
          <div className="text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
            Signal Score
          </div>
          <div className="mt-3 font-mono text-5xl text-[var(--score)]">
            {Math.round(signal.overallScore)}
          </div>
          <div className="mt-1 text-sm text-[var(--muted)]">{scoreLabel(signal.overallScore)}</div>
          <Link
            href={`/news/${signal.slug}`}
            className="mt-5 inline-flex items-center gap-2 text-sm text-[var(--link)]"
          >
            View signal <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-md bg-[var(--accent-soft)] p-4">
          <div className="text-[11px] font-semibold tracking-[0.15em] text-[var(--muted)] uppercase">
            Why it matters
          </div>
          <p className="mt-2 text-sm leading-6 text-[var(--foreground)]">{firstWhy}</p>
        </div>
        <div className="rounded-md bg-[var(--muted-soft)] p-4">
          <div className="text-[11px] font-semibold tracking-[0.15em] text-[var(--muted)] uppercase">
            Momentum note
          </div>
          <p className="mt-2 text-sm leading-6 text-[var(--foreground)]">{secondWhy}</p>
        </div>
      </div>

      {tags.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}

function BriefingList({ signals }: { signals: Signal[] }) {
  return (
    <section className="pt-6">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="text-sm font-semibold tracking-[0.16em] text-[var(--foreground)] uppercase">
            Briefing
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Ranked signals from the current ingestion and AI analysis pipeline.
          </p>
        </div>
        <Link href="/latest" className="hidden text-sm text-[var(--link)] sm:block">
          View latest
        </Link>
      </div>

      <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {signals.map((signal) => {
          const tone = categoryTone[signal.category] ?? "var(--accent)";

          return (
            <Link
              key={signal.id}
              href={`/news/${signal.slug}`}
              className="grid gap-4 py-5 transition hover:bg-[var(--muted-soft)] md:grid-cols-[150px_1fr_72px_28px]"
            >
              <div className="flex items-start gap-2 text-[11px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                <span className="mt-1 h-2 w-2 rounded-full" style={{ backgroundColor: tone }} />
                <span>{categoryLabels[signal.category] ?? signal.category}</span>
              </div>
              <div>
                <h3 className="text-lg leading-snug text-[var(--foreground)]">
                  {signal.article.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm leading-6 text-[var(--muted)]">
                  {signal.summary}
                </p>
                <div className="mt-2 flex gap-2 text-xs text-[var(--muted)]">
                  <span>{signal.article.source.name}</span>
                  <span>·</span>
                  <span>{timeAgo(signal.article.publishedAt)}</span>
                </div>
              </div>
              <div className="font-mono text-2xl text-[var(--score)]">
                {Math.round(signal.overallScore)}
                <div className="font-sans text-xs text-[var(--muted)]">
                  {scoreLabel(signal.overallScore)}
                </div>
              </div>
              <Bookmark className="mt-1 h-4 w-4 text-[var(--muted)]" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function TrendRadar({ trends }: { trends: Trend[] }) {
  const visibleTrends = trends.filter((trend) => trend.signalCount > 0 || trend.momentumScore > 0);

  return (
    <section className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-semibold tracking-[0.12em] uppercase">Trend Radar</h3>
        <span className="text-xs text-[var(--muted)]">Momentum</span>
      </div>
      <div className="mt-4 space-y-3">
        {visibleTrends.length > 0 ? (
          visibleTrends.slice(0, 5).map((trend) => (
            <Link
              key={trend.id}
              href={`/trends/${trend.slug}`}
              className="grid grid-cols-[1fr_52px] items-center gap-3 text-sm"
            >
              <div>
                <div className="text-[var(--foreground)]">{trend.name}</div>
                <div className="text-xs text-[var(--muted)]">{trend.signalCount} signals</div>
              </div>
              <div className="text-right font-mono text-[var(--score)]">
                {Math.round(trend.momentumScore)}
              </div>
            </Link>
          ))
        ) : (
          <p className="text-sm leading-6 text-[var(--muted)]">
            Momentum appears here once processed signals are mapped to trends.
          </p>
        )}
      </div>
      <Link
        href="/trending"
        className="mt-4 inline-flex items-center gap-2 text-sm text-[var(--link)]"
      >
        View trending <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </section>
  );
}

function ScoreBreakdown({ signal }: { signal?: Signal }) {
  if (!signal) return null;

  const scores = [
    ["Importance", signal.importanceScore],
    ["Novelty", signal.noveltyScore],
    ["Trend", signal.trendScore],
    ["Recency", signal.recencyScore],
  ].filter((score): score is [string, number] => typeof score[1] === "number");

  return (
    <section className="border-b border-[var(--border)] pb-5">
      <h3 className="text-sm font-semibold tracking-[0.12em] uppercase">Signal Anatomy</h3>
      <div className="mt-4 space-y-3">
        {scores.map(([label, value]) => (
          <div key={label}>
            <div className="flex justify-between text-xs text-[var(--muted)]">
              <span>{label}</span>
              <span>{Math.round(value)}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-[var(--muted-soft)]">
              <div
                className="h-1.5 rounded-full bg-[var(--accent)]"
                style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function TopicsPanel({ topics }: { topics: Topic[] }) {
  return (
    <section className="border-b border-[var(--border)] pb-5">
      <h3 className="text-sm font-semibold tracking-[0.12em] uppercase">Active Topics</h3>
      <div className="mt-4 space-y-3">
        {topics.slice(0, 5).map((topic) => (
          <Link
            key={topic.id}
            href={`/topic/${topic.slug}`}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span className="text-[var(--foreground)]">{topic.name}</span>
            <span className="font-mono text-xs text-[var(--muted)]">{topic.signalCount}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function WatchlistPanel({ watchlist }: { watchlist: WatchlistItem[] }) {
  return (
    <section className="border-b border-[var(--border)] pb-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold tracking-[0.12em] uppercase">Watchlist</h3>
        <Link href="/watchlists" className="text-xs text-[var(--link)]">
          Manage
        </Link>
      </div>
      <div className="mt-4 space-y-3">
        {watchlist.length > 0 ? (
          watchlist.slice(0, 4).map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
              <span className="text-[var(--foreground)]">{item.keyword}</span>
              <span className="text-xs text-[var(--muted)] capitalize">{item.type}</span>
            </div>
          ))
        ) : (
          <p className="text-sm leading-6 text-[var(--muted)]">
            Track companies, topics, and keywords from the Watchlist page.
          </p>
        )}
      </div>
    </section>
  );
}

function SourcePanel({ signals }: { signals: Signal[] }) {
  const mix = sourceMix(signals);

  return (
    <section>
      <h3 className="text-sm font-semibold tracking-[0.12em] uppercase">Source Mix</h3>
      <div className="mt-4 space-y-3">
        {mix.length > 0 ? (
          mix.map((source) => (
            <div key={source.name} className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate text-[var(--foreground)]">{source.name}</span>
              <span className="font-mono text-xs text-[var(--muted)]">{source.count}</span>
            </div>
          ))
        ) : (
          <p className="text-sm leading-6 text-[var(--muted)]">
            Source distribution appears after RSS ingestion produces signals.
          </p>
        )}
      </div>
    </section>
  );
}

function EmptyBriefing() {
  return (
    <section className="mt-12 max-w-3xl border-y border-[var(--border)] py-12">
      <div className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
        Briefing pending
      </div>
      <h1 className="editorial-headline mt-4 text-4xl leading-tight text-[var(--foreground)] md:text-5xl">
        No processed signals are ready yet.
      </h1>
      <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--muted)]">
        Once RSS ingestion and the AI pipeline create signal records, this page will rank them into
        a daily intelligence briefing with summaries, impact notes, momentum scores, and source
        context.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          ["1", "Fetch RSS sources"],
          ["2", "Generate AI signals"],
          ["3", "Rank by score"],
        ].map(([step, label]) => (
          <div key={step} className="rounded-md border border-[var(--border)] p-4">
            <div className="font-mono text-sm text-[var(--score)]">{step}</div>
            <div className="mt-2 text-sm text-[var(--foreground)]">{label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

const interestLabels: Record<string, string> = {
  ai: "AI & ML",
  ev: "Electric Mobility",
  energy: "Energy Systems",
  climate_tech: "Climate Tech",
  robotics: "Robotics",
  semiconductors: "Semiconductors",
  space: "Space Systems",
};

function SectionOrder({ signedIn }: { signedIn: boolean }) {
  const sections = signedIn
    ? ["Following", "For You", "Trending", "Top Signals"]
    : ["Trending", "Top Signals", "Latest"];

  return (
    <nav className="mb-7 flex flex-wrap gap-2 border-b border-[var(--border)] pb-4">
      {sections.map((section, index) => (
        <Link
          key={section}
          href={
            section === "Following"
              ? "/following"
              : section === "Trending"
                ? "/trending"
                : section === "Latest"
                  ? "/latest"
                  : "/"
          }
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 text-[11px] font-medium tracking-[0.08em] text-[var(--muted)] uppercase transition hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
        >
          <span className="font-mono text-[10px]">{index + 1}</span>
          {section}
        </Link>
      ))}
    </nav>
  );
}

export function BriefingHome({
  signals,
  latest,
  trends,
  topics,
  watchlist,
  userId,
  topInterests,
}: {
  signals: Signal[];
  latest: Signal[];
  trends: Trend[];
  topics: Topic[];
  watchlist: WatchlistItem[];
  userId?: string;
  topInterests?: string[];
}) {
  const [lead, ...rest] = signals;
  const briefingSignals = rest.slice(0, 7);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="flex">
        <AppSidebar />
        <main className="min-w-0 flex-1 px-5 py-6 lg:px-8">
          <header className="mb-7 flex flex-col gap-4 border-b border-[var(--border)] pb-6 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-5 flex items-center justify-between lg:hidden">
                <Link href="/" className="editorial-headline text-3xl">
                  Deepulse
                </Link>
                <UserMenu />
              </div>
              <div className="text-sm text-[var(--muted)]">{formatDate()}</div>
              <div className="mt-1 text-sm text-[var(--muted)]">
                {userId ? "Personalized edition" : "Global edition"}
              </div>
              {userId && topInterests && topInterests.length > 0 && (
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] tracking-[0.1em] text-[var(--muted)] uppercase">
                    Your interests
                  </span>
                  {topInterests.map((cat) => (
                    <Link
                      key={cat}
                      href={`/category/${cat}`}
                      className="rounded-full border border-[var(--border)] px-2.5 py-0.5 text-[10px] text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
                    >
                      {interestLabels[cat] ?? cat}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/search"
                className="flex h-10 min-w-0 items-center gap-3 rounded-md border border-[var(--border)] px-3 text-sm text-[var(--muted)] transition hover:border-[var(--border-strong)] sm:w-[360px]"
              >
                <Search className="h-4 w-4" />
                <span className="truncate">Search signals, companies, topics...</span>
              </Link>
              <ThemeToggle />
              <div className="hidden lg:block">
                <UserMenu />
              </div>
            </div>
          </header>

          <SectionOrder signedIn={Boolean(userId)} />

          {lead ? (
            <>
              <LeadStory signal={lead} />
              <BriefingList signals={briefingSignals} />
            </>
          ) : (
            <EmptyBriefing />
          )}
        </main>

        <aside className="hidden w-[340px] shrink-0 border-l border-[var(--border)] px-5 py-6 xl:block">
          <div className="space-y-6">
            <AdBanner slot="SIDEBAR_TOP" />
            <TrendRadar trends={trends} />
            <ScoreBreakdown signal={lead} />
            <TopicsPanel topics={topics} />
            <WatchlistPanel watchlist={watchlist} />
            <SourcePanel signals={latest.length > 0 ? latest : signals} />
            <NewsletterSubscribe />
          </div>
        </aside>
      </div>
    </div>
  );
}
