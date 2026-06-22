"use client";

import { useState } from "react";

interface PricingPageProps {
  currentPlan?: string;
}

function isPremiumPlan(plan?: string) {
  return plan === "premium" || plan === "pro" || plan === "intelligence";
}

export function PricingCard({ currentPlan }: PricingPageProps) {
  const [loading, setLoading] = useState<string | null>(null);

  async function handleUpgrade(interval: "month" | "year") {
    const loadingKey = `premium-${interval}`;
    setLoading(loadingKey);
    try {
      const res = await fetch("/api/checkout/create-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "premium", interval }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error("Checkout error:", err);
    } finally {
      setLoading(null);
    }
  }

  const premium = isPremiumPlan(currentPlan);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-md border border-[var(--border)] p-6">
        <h3 className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
          Free
        </h3>
        <div className="mt-4">
          <span className="font-mono text-4xl text-[var(--foreground)]">$0</span>
          <span className="ml-1 text-xs text-[var(--muted)]">/forever</span>
        </div>
        <ul className="mt-6 space-y-3 text-sm text-[var(--muted)]">
          <li>+ All basic news signals</li>
          <li>+ Basic search and category browsing</li>
          <li>+ Follow companies, topics, and trends</li>
          <li>+ Personalized homepage and newsletter</li>
          <li>+ Bookmarks</li>
          <li className="opacity-60">- 20 follow objects</li>
          <li className="opacity-60">- No watchlists or alert rules</li>
        </ul>
        <button
          disabled
          className="mt-6 w-full rounded-md border border-[var(--border)] py-3 text-xs font-medium tracking-[0.08em] text-[var(--muted)] uppercase"
        >
          {!premium ? "Current Plan" : "Included"}
        </button>
      </div>

      <div className="relative rounded-md border-2 border-[var(--foreground)] p-6">
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[var(--background)] px-3 py-0.5 text-[10px] font-medium tracking-[0.08em] text-[var(--foreground)] uppercase">
          Intelligence Layer
        </div>
        <h3 className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
          Premium
        </h3>
        <div className="mt-4">
          <span className="font-mono text-4xl text-[var(--foreground)]">$19</span>
          <span className="ml-1 text-xs text-[var(--muted)]">/month</span>
        </div>
        <p className="mt-1 text-[10px] tracking-[0.08em] text-[var(--muted)] uppercase">
          or $199/year
        </p>
        <ul className="mt-6 space-y-3 text-sm text-[var(--muted)]">
          <li>+ Everything in Free</li>
          <li>+ Unlimited follows</li>
          <li>+ Watchlists for companies, topics, and keywords</li>
          <li>+ Trend reports and historical intelligence</li>
          <li>+ Trend alerts</li>
          <li>+ AI Analyst queries</li>
          <li>+ Premium newsletter</li>
        </ul>
        {premium ? (
          <button
            disabled
            className="mt-6 w-full rounded-md border border-[var(--border)] py-3 text-xs font-medium tracking-[0.08em] text-[var(--muted)] uppercase"
          >
            Current Plan
          </button>
        ) : (
          <div className="mt-6 space-y-2">
            <button
              onClick={() => handleUpgrade("month")}
              disabled={loading === "premium-month"}
              className="w-full rounded-md bg-[var(--foreground)] py-3 text-xs font-medium tracking-[0.08em] text-[var(--background)] uppercase hover:opacity-90 disabled:opacity-50"
            >
              {loading === "premium-month" ? "Loading..." : "Subscribe Monthly"}
            </button>
            <button
              onClick={() => handleUpgrade("year")}
              disabled={loading === "premium-year"}
              className="w-full rounded-md border border-[var(--foreground)] py-3 text-xs font-medium tracking-[0.08em] text-[var(--foreground)] uppercase hover:bg-[var(--muted-soft)] disabled:opacity-50"
            >
              {loading === "premium-year" ? "Loading..." : "Subscribe Yearly ($199)"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
