"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Network, RefreshCw } from "lucide-react";

type Stats = { entities: number; relations: number; mentions: number; threads: number };

export default function AdminGraphPage() {
  const [stats, setStats] = useState<Stats>({ entities: 0, relations: 0, mentions: 0, threads: 0 });
  const [running, setRunning] = useState("");
  const [message, setMessage] = useState("");

  async function loadStats() {
    const response = await fetch("/api/admin/graph/stats");
    if (response.ok) setStats(await response.json());
  }

  useEffect(() => {
    loadStats();
  }, []);

  async function run(mode: "entities" | "threads" | "all") {
    setRunning(mode);
    setMessage("");
    try {
      const response = await fetch("/api/admin/graph/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, limit: 120, force: mode === "threads" }),
      });
      const data = await response.json();
      setMessage(response.ok ? `${mode} sync completed.` : data.error || "Sync failed.");
      await loadStats();
    } finally {
      setRunning("");
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">News Graph</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Sync entities from structured signal analysis and build threads.
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-4">
        {[
          ["Entities", stats.entities],
          ["Relationships", stats.relations],
          ["Mentions", stats.mentions],
          ["Threads", stats.threads],
        ].map(([label, value]) => (
          <div key={label} className="border border-[var(--border)] bg-[var(--card)] p-4">
            <div className="text-xs tracking-[0.12em] text-[var(--muted)] uppercase">{label}</div>
            <div className="mt-2 font-mono text-2xl">{value}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="border border-[var(--border)] bg-[var(--card)] p-5">
          <Network className="h-5 w-5 text-[var(--accent)]" />
          <h2 className="mt-4 font-semibold">Entity sync</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Create entity mentions and co-occurrence relationships from published signals.
          </p>
          <button
            onClick={() => run("entities")}
            disabled={Boolean(running)}
            className="mt-5 inline-flex items-center gap-2 bg-[var(--foreground)] px-4 py-2 text-sm text-[var(--background)] disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${running === "entities" ? "animate-spin" : ""}`} />
            {running === "entities" ? "Syncing..." : "Sync entities"}
          </button>
        </section>
        <section className="border border-[var(--border)] bg-[var(--card)] p-5">
          <Network className="h-5 w-5 text-[var(--accent)]" />
          <h2 className="mt-4 font-semibold">Thread build</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Group entities with multiple signal mentions into chronological News Threads.
          </p>
          <button
            onClick={() => run("threads")}
            disabled={Boolean(running)}
            className="mt-5 bg-[var(--foreground)] px-4 py-2 text-sm text-[var(--background)] disabled:opacity-50"
          >
            {running === "threads" ? "Building..." : "Build threads"}
          </button>
        </section>
        <section className="border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="font-semibold">Full refresh</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Run both operations in sequence, rebuilding thread relationships from the latest entity
            index.
          </p>
          <button
            onClick={() => run("all")}
            disabled={Boolean(running)}
            className="mt-5 border border-[var(--border)] px-4 py-2 text-sm disabled:opacity-50"
          >
            {running === "all" ? "Refreshing..." : "Run full refresh"}
          </button>
        </section>
      </div>
      {message ? <p className="text-sm text-[var(--muted)]">{message}</p> : null}
      <div className="flex gap-4 text-sm">
        <Link href="/admin/entities" className="text-[var(--link)]">
          Manage entities
        </Link>
        <Link href="/admin/threads" className="text-[var(--link)]">
          Manage threads
        </Link>
        <Link href="/graph" className="text-[var(--link)]">
          Open public graph
        </Link>
      </div>
    </div>
  );
}
