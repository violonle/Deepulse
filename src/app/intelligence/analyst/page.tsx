import { AnalystConsole } from "@/components/intelligence/AnalystConsole";
import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";
import { redirect } from "next/navigation";
import { getPremiumAccess } from "@/lib/premium-access";

export default async function AnalystPage() {
  const access = await getPremiumAccess();
  if (!access.userId) {
    redirect("/sign-in?redirect=/intelligence/analyst");
  }
  if (!access.hasPremium) {
    redirect("/pricing?from=/intelligence/analyst");
  }

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Scope">
            The analyst reads indexed signals, trends, and trend reports. It does not replace source
            articles or external diligence.
          </RailSection>
          <RailSection title="Best Queries">
            Ask about market shifts, competitive pressure, weak signals, and monitoring priorities.
          </RailSection>
        </InfoRail>
      }
    >
      <div className="mx-auto max-w-4xl">
        <PageHeader
          eyebrow="AI Analyst"
          title="Ask the Signal Corpus"
          description="Query the current news intelligence layer and get a cited analyst read."
        />
        <div className="mt-8">
          <AnalystConsole />
        </div>
      </div>
    </AppShell>
  );
}
