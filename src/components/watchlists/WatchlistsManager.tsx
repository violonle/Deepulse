"use client";

import { useEffect, useState } from "react";

interface AlertRule {
  id: string;
  alertType: string;
  enabled: boolean;
}

interface WatchlistItem {
  id: string;
  type: string;
  keyword: string;
  notifyEmail: boolean;
  createdAt: string;
  alertRules?: AlertRule[];
}

export function WatchlistsManager() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [type, setType] = useState("company");
  const [message, setMessage] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchWatchlists();
  }, []);

  async function fetchWatchlists() {
    setLoading(true);
    try {
      const res = await fetch("/api/watchlists");
      const data = await res.json();
      setItems(data.watchlist || []);
      setMessage(res.ok ? "" : data.error || "Unable to load watchlists.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!keyword.trim()) return;

    setAdding(true);
    setMessage("");
    try {
      const res = await fetch("/api/watchlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, keyword: keyword.trim() }),
      });
      const data = await res.json();

      if (res.ok) {
        setKeyword("");
        await fetchWatchlists();
      } else {
        setMessage(data.error || "Unable to add watchlist item.");
      }
    } finally {
      setAdding(false);
    }
  }

  async function handleRemove(id: string) {
    await fetch(`/api/watchlist/${id}`, { method: "DELETE" });
    setItems((current) => current.filter((item) => item.id !== id));
  }

  return (
    <div>
      <form
        onSubmit={handleAdd}
        className="grid gap-3 border-y border-[var(--border)] py-5 md:grid-cols-[150px_1fr_96px]"
      >
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="h-10 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="company">Company</option>
          <option value="topic">Topic</option>
          <option value="keyword">Keyword</option>
        </select>
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Tesla, AI Agents, Battery Supply"
          className="h-10 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={adding}
          className="h-10 rounded-md bg-[var(--foreground)] px-4 text-sm font-medium text-[var(--background)] hover:opacity-90 disabled:opacity-50"
        >
          {adding ? "Adding" : "Add"}
        </button>
      </form>

      {message && <p className="mt-4 text-sm text-[var(--risk)]">{message}</p>}

      <div className="mt-6 divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {loading && <p className="py-4 text-sm text-[var(--muted)]">Loading...</p>}

        {!loading && items.length === 0 && (
          <div className="py-12 text-center text-sm text-[var(--muted)]">
            No watchlist items yet. Premium users can monitor companies, topics, and keywords here.
          </div>
        )}

        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between"
          >
            <div>
              <div className="flex items-center gap-3">
                <span className="rounded-sm border border-[var(--border)] px-2 py-0.5 text-[10px] font-medium tracking-[0.08em] text-[var(--muted)] uppercase">
                  {item.type}
                </span>
                <span className="text-sm text-[var(--foreground)]">{item.keyword}</span>
                {item.notifyEmail && (
                  <span className="text-[10px] tracking-[0.08em] text-[var(--accent)] uppercase">
                    email
                  </span>
                )}
              </div>
              <div className="mt-2 text-xs text-[var(--muted)]">
                {item.alertRules?.length
                  ? `${item.alertRules.length} alert rule${item.alertRules.length === 1 ? "" : "s"}`
                  : "No alert rules"}
              </div>
            </div>
            <button
              onClick={() => handleRemove(item.id)}
              className="self-start text-xs text-[var(--risk)] hover:underline md:self-auto"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
