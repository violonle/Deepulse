"use client";

import { useCallback, useEffect, useState } from "react";

interface AnalystQueryRow {
  id: string;
  query: string;
  answer: string;
  citations?: unknown;
  createdAt: string;
  user: { email: string; plan: string };
}

function citationCount(citations: unknown) {
  if (!citations || typeof citations !== "object") return 0;
  const value = citations as Record<string, unknown>;
  return ["signals", "trends", "reports"].reduce((sum, key) => {
    const item = value[key];
    return sum + (Array.isArray(item) ? item.length : 0);
  }, 0);
}

export default function AdminAnalystQueriesPage() {
  const [queries, setQueries] = useState<AnalystQueryRow[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadQueries = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page), limit: "50" });
    if (search.trim()) params.set("q", search.trim());
    const res = await fetch(`/api/admin/analyst-queries?${params}`);
    const data = await res.json();
    setQueries(data.queries || []);
    setTotalPages(data.pagination?.totalPages || 1);
  }, [page, search]);

  useEffect(() => {
    loadQueries();
  }, [loadQueries]);

  function applySearch(event: React.FormEvent) {
    event.preventDefault();
    setPage(1);
    loadQueries();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analyst Queries</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Audit Premium AI Analyst questions, answers, and citation coverage.
        </p>
      </div>

      <form
        onSubmit={applySearch}
        className="flex gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4"
      >
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search questions, answers, or user email"
          className="h-10 min-w-0 flex-1 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
        />
        <button className="h-10 rounded-md bg-[var(--foreground)] px-4 text-sm text-[var(--background)]">
          Search
        </button>
      </form>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
        {queries.length === 0 ? (
          <div className="p-12 text-center text-sm text-[var(--muted)]">
            No analyst queries found.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {queries.map((item) => (
              <article
                key={item.id}
                className="grid gap-4 px-5 py-4 lg:grid-cols-[220px_1fr_120px]"
              >
                <div>
                  <div className="text-sm font-medium">{item.user.email}</div>
                  <div className="mt-1 text-xs text-[var(--muted)]">
                    {item.user.plan} · {new Date(item.createdAt).toLocaleString()}
                  </div>
                </div>
                <div>
                  <h2 className="line-clamp-2 text-sm font-medium">{item.query}</h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--muted)]">
                    {item.answer}
                  </p>
                </div>
                <div className="text-sm text-[var(--muted)]">
                  {citationCount(item.citations)} citations
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-sm text-[var(--muted)]">
        <button
          onClick={() => setPage((current) => Math.max(current - 1, 1))}
          disabled={page <= 1}
          className="rounded-md border border-[var(--border)] px-3 py-2 disabled:opacity-50"
        >
          Previous
        </button>
        <span>
          Page {page} / {totalPages}
        </span>
        <button
          onClick={() => setPage((current) => Math.min(current + 1, totalPages))}
          disabled={page >= totalPages}
          className="rounded-md border border-[var(--border)] px-3 py-2 disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
