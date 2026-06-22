import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { PricingCard } from "@/components/pricing/PricingCard";
import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let currentPlan = "free";

  if (user) {
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { plan: true },
    });
    currentPlan = dbUser?.plan || "free";
  }

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Product Logic">
            Free covers the news layer. Premium sells intelligence workflows: monitoring, reports,
            alerts, and analyst queries.
          </RailSection>
        </InfoRail>
      }
    >
      <main className="mx-auto w-full max-w-5xl">
        <PageHeader
          eyebrow="Pricing"
          title="News is free. Intelligence is Premium."
          description="Choose the free briefing layer or unlock monitoring and analysis workflows."
        />
        <div className="mt-10">
          <PricingCard currentPlan={currentPlan} />
        </div>
      </main>
    </AppShell>
  );
}
