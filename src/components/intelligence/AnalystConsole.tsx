"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface CitationSignal {
  id: string;
  slug: string;
  title: string;
  source: string;
  score: number;
}

interface AnalystResult {
  answer: string;
  citations: {
    signals: CitationSignal[];
    trends: Array<{ id: string; slug: string; name: string; momentumScore: number }>;
    reports: Array<{ id: string; trend: string; period: string }>;
  };
}

interface AnalystHistoryItem {
  id: string;
  query: string;
  answer: string;
  citations?: AnalystResult["citations"];
  createdAt: string;
}

export function AnalystConsole() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<AnalystResult | null>(null);
  const [history, setHistory] = useState<AnalystHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function loadHistory() {
    const res = await fetch("/api/analyst/query");
    const data = await res.json();
    if (res.ok) setHistory(data.history || []);
  }

  useEffect(() => {
    loadHistory().catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/analyst/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();

      if (res.ok) {
        setResult(data);
        await loadHistory();
      } else {
        setMessage(data.error || "Unable to run analyst query.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="border-y border-[var(--border)] py-5">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          rows={4}
          placeholder="What changes if autonomous driving suppliers consolidate in China?"
          className="w-full resize-none rounded-md border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm leading-6 text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
        />
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs text-[var(--muted)]">
            Premium analyst queries use the current signal and trend corpus.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="h-10 rounded-md bg-[var(--foreground)] px-4 text-sm font-medium text-[var(--background)] hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Analyzing" : "Ask Analyst"}
          </button>
        </div>
      </form>

      {message && <p className="text-sm text-[var(--risk)]">{message}</p>}

      {history.length > 0 && (
        <section className="rounded-md border border-[var(--border)] p-5">
          <h2 className="text-sm font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">
            Recent Queries
          </h2>
          <div className="mt-4 divide-y divide-[var(--border)]">
            {history.slice(0, 5).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setQuery(item.query);
                  setResult({
                    answer: item.answer,
                    citations: item.citations || { signals: [], trends: [], reports: [] },
                  });
                }}
                className="block w-full py-3 text-left text-sm hover:text-[var(--link)]"
              >
                <span className="line-clamp-1">{item.query}</span>
                <span className="mt-1 block text-xs text-[var(--muted)]">
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {result && (
        <section className="space-y-6">
          <div className="rounded-md border border-[var(--border)] p-5">
            <h2 className="text-sm font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">
              Analyst Read
            </h2>
            <pre className="mt-4 font-sans text-sm leading-7 whitespace-pre-wrap text-[var(--foreground)]">
              {result.answer}
            </pre>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-md border border-[var(--border)] p-5">
              <h3 className="text-sm font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">
                Signal Citations
              </h3>
              <div className="mt-4 space-y-3">
                {result.citations.signals.length === 0 ? (
                  <p className="text-sm text-[var(--muted)]">No matching signals.</p>
                ) : (
                  result.citations.signals.map((signal) => (
                    <Link
                      key={signal.id}
                      href={`/news/${signal.slug}`}
                      className="block text-sm leading-6 hover:text-[var(--link)]"
                    >
                      {signal.title}
                      <span className="block text-xs text-[var(--muted)]">
                        {signal.source} · {Math.round(signal.score)} score
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-md border border-[var(--border)] p-5">
              <h3 className="text-sm font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">
                Trend Context
              </h3>
              <div className="mt-4 space-y-3">
                {result.citations.trends.length === 0 ? (
                  <p className="text-sm text-[var(--muted)]">No matching trends.</p>
                ) : (
                  result.citations.trends.map((trend) => (
                    <Link
                      key={trend.id}
                      href={`/trends/${trend.slug}`}
                      className="block text-sm hover:text-[var(--link)]"
                    >
                      {trend.name}
                      <span className="block text-xs text-[var(--muted)]">
                        {Math.round(trend.momentumScore)} momentum
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
