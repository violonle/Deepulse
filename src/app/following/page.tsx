import Link from "next/link";
import {
  AppShell,
  EmptyState,
  InfoRail,
  PageHeader,
  RailSection,
} from "@/components/layout/AppShell";
import { SignalList } from "@/components/signal/SignalList";
import { createClient } from "@/lib/supabase/server";
import { getFollowedSignals, getUserFollows } from "@/lib/follows";

export default async function FollowingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <AppShell
        rail={
          <InfoRail>
            <RailSection title="Following">
              Follow companies, topics, and trends to create a personal front page without changing
              the global briefing.
            </RailSection>
          </InfoRail>
        }
      >
        <div className="mx-auto max-w-4xl">
          <PageHeader
            eyebrow="Following"
            title="Your Followed Signals"
            description="A personalized edition built from the companies, topics, and trends you follow."
          />
          <div className="mt-8">
            <EmptyState
              title="Sign in to build your edition"
              description="Following is available on the free plan. Once signed in, your followed objects shape this feed and newsletter personalization."
            />
          </div>
        </div>
      </AppShell>
    );
  }

  const [follows, signals] = await Promise.all([
    getUserFollows(user.id),
    getFollowedSignals(user.id, 60),
  ]);

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Follow Objects">
            {follows.length} active follow{follows.length === 1 ? "" : "s"}. Free accounts can
            follow up to 20 objects; Premium accounts have no follow limit.
          </RailSection>
          <RailSection title="Ranking">
            This feed prioritizes direct matches first, then falls back to signal quality and
            recency.
          </RailSection>
        </InfoRail>
      }
    >
      <div className="mx-auto max-w-4xl">
        <PageHeader
          eyebrow="Following"
          title="Your Followed Signals"
          description="Company, topic, and trend coverage from the objects you follow."
          actions={
            <Link
              href="/search"
              className="inline-flex h-10 items-center rounded-md border border-[var(--border)] px-4 text-sm text-[var(--foreground)] hover:border-[var(--border-strong)]"
            >
              Find objects
            </Link>
          }
        />
        <div className="mt-8">
          {follows.length === 0 ? (
            <EmptyState
              title="No followed objects yet"
              description="Follow topics, trends, or companies to turn this page into your personal news desk."
            />
          ) : (
            <SignalList signals={signals as never} />
          )}
        </div>
      </div>
    </AppShell>
  );
}
