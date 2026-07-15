"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";

type Thread = {
  id: string;
  topic: string;
  summary?: string | null;
  updatedAt?: string | null;
  _count: { threadSignals: number };
  threadSignals: { id: string; signal: { article: { title: string } } }[];
};

export default function AdminThreadsPage() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const response = await fetch("/api/admin/threads");
    const data = await response.json();
    setThreads(data.threads || []);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  async function remove(id: string) {
    if (!confirm("Delete this thread?")) return;
    const response = await fetch(`/api/admin/threads/${id}`, { method: "DELETE" });
    if (response.ok) setThreads((current) => current.filter((thread) => thread.id !== id));
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">News Threads</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Review generated event timelines and their linked signals.
        </p>
      </header>
      <div className="border border-[var(--border)] bg-[var(--card)]">
        {loading ? (
          <div className="p-12 text-center text-sm text-[var(--muted)]">Loading threads...</div>
        ) : null}
        {!loading && threads.length === 0 ? (
          <div className="p-12 text-center text-sm text-[var(--muted)]">
            No threads found. Run a build from News Graph.
          </div>
        ) : null}
        <div className="divide-y divide-[var(--border)]">
          {threads.map((thread) => (
            <div
              key={thread.id}
              className="grid gap-4 px-5 py-5 lg:grid-cols-[1fr_120px_40px] lg:items-start"
            >
              <div>
                <Link
                  href={`/thread/${thread.id}`}
                  className="font-medium hover:text-[var(--link)]"
                >
                  {thread.topic}
                </Link>
                <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{thread.summary}</p>
                <div className="mt-3 space-y-1 text-xs text-[var(--muted)]">
                  {thread.threadSignals.slice(0, 3).map((item, index) => (
                    <div key={item.id}>
                      {index + 1}. {item.signal.article.title}
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-sm text-[var(--muted)]">
                {thread._count.threadSignals} signals
              </div>
              <button
                type="button"
                title="Delete thread"
                aria-label={`Delete ${thread.topic}`}
                onClick={() => remove(thread.id)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
