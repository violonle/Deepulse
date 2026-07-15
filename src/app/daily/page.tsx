"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";
import type { DailyDigestContent } from "@/lib/daily-digest";

type DigestSummary = { id: string; date: string; title: string };
type Digest = DigestSummary & { content: DailyDigestContent };

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function DailyBriefPage() {
  const [digests, setDigests] = useState<DigestSummary[]>([]);
  const [active, setActive] = useState<Digest | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDigest = useCallback((date?: string) => {
    setLoading(true);
    fetch(date ? `/api/daily?date=${date}` : "/api/daily")
      .then((response) => response.json())
      .then((data) => {
        setActive(data.daily || null);
        setDigests(data.digests || []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => loadDigest(), [loadDigest]);
  const itemCount = useMemo(
    () => active?.content.sections.reduce((total, section) => total + section.items.length, 0) || 0,
    [active]
  );

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Archive">
            <div className="space-y-1">
              {digests.map((digest) => {
                const date = digest.date.slice(0, 10);
                return (
                  <button
                    key={digest.id}
                    type="button"
                    onClick={() => loadDigest(date)}
                    className={`block w-full border-l px-3 py-2 text-left text-xs transition ${
                      active?.id === digest.id
                        ? "border-[var(--foreground)] text-[var(--foreground)]"
                        : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {date}
                  </button>
                );
              })}
            </div>
          </RailSection>
          <RailSection title="Editorial Method">
            The brief groups the highest-ranked published signals by sector. Every item links back
            to its signal and original source.
          </RailSection>
        </InfoRail>
      }
    >
      <div className="mx-auto max-w-4xl">
        <PageHeader
          eyebrow="Daily Intelligence"
          title="Daily Brief"
          description="A compact sector-by-sector briefing built from the strongest signals in the pipeline."
        />

        {loading ? (
          <div className="py-24 text-center text-sm text-[var(--muted)]">
            Loading daily brief...
          </div>
        ) : !active ? (
          <div className="mt-8 border border-dashed border-[var(--border)] py-24 text-center text-sm text-[var(--muted)]">
            <p>No daily brief has been generated yet.</p>
            <p className="mt-2 text-xs">An administrator can generate the first edition.</p>
          </div>
        ) : (
          <article className="mt-8">
            <header className="border-b border-[var(--border)] pb-6">
              <div className="text-xs tracking-[0.12em] text-[var(--muted)] uppercase">
                {active.date.slice(0, 10)} / {itemCount} signals / Deepulse Daily
              </div>
              <h2 className="editorial-headline mt-3 text-4xl">{active.title}</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">{formatDate(active.date)}</p>
              {active.content.overview ? (
                <p className="mt-5 max-w-3xl text-base leading-7 text-[var(--muted)]">
                  {active.content.overview}
                </p>
              ) : null}
            </header>

            <div className="mt-8 space-y-10">
              {active.content.sections.map((section, sectionIndex) => (
                <section key={section.title}>
                  <div className="flex items-center gap-3 border-b border-[var(--border)] pb-2">
                    <span className="font-mono text-sm text-[var(--accent)]">
                      {String(sectionIndex + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-lg font-semibold">{section.title}</h3>
                    <span className="text-xs text-[var(--muted)]">
                      {section.items.length} signals
                    </span>
                  </div>
                  <div className="divide-y divide-[var(--border)]">
                    {section.items.map((item) => (
                      <div key={`${section.title}-${item.url}`} className="py-5">
                        <div className="flex items-start justify-between gap-4">
                          <Link
                            href={item.url}
                            className="text-base font-medium hover:text-[var(--link)]"
                          >
                            {item.title}
                          </Link>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                        </div>
                        <div className="mt-1 text-xs text-[var(--muted)]">{item.source}</div>
                        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.summary}</p>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </article>
        )}
      </div>
    </AppShell>
  );
}
