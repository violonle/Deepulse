import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";
import { WatchlistsManager } from "@/components/watchlists/WatchlistsManager";

export default function WatchlistsPage() {
  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Premium Monitoring">
            Watchlists are active monitoring objects for companies, topics, and keywords. They are
            separate from free follows.
          </RailSection>
          <RailSection title="Alerts">
            Alert rules can be attached to watchlist items for major events, momentum changes, and
            report readiness.
          </RailSection>
        </InfoRail>
      }
    >
      <div className="mx-auto max-w-4xl">
        <PageHeader
          eyebrow="Premium"
          title="Watchlists"
          description="Monitor companies, topics, and keywords with alert-ready intelligence workflows."
        />
        <div className="mt-8">
          <WatchlistsManager />
        </div>
      </div>
    </AppShell>
  );
}
