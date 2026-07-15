"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle } from "lucide-react";

type LogType = "errors" | "fetches" | "ai";

const logTypeLabels: Record<LogType, string> = {
  errors: "Errors",
  fetches: "Fetches",
  ai: "AI Processing",
};

const statusLabel = (value?: string, resolved?: boolean) => {
  const key = value || (resolved ? "resolved" : "open");
  const labels: Record<string, string> = {
    completed: "Completed",
    failed: "Failed",
    pending: "Pending",
    open: "Open",
    resolved: "Resolved",
    info: "Info",
    error: "Error",
    warn: "Warning",
  };
  return labels[key] || key;
};

interface LogRow {
  id: string;
  source?: string;
  level?: string;
  message?: string;
  resolved?: boolean;
  status?: string;
  errorMessage?: string | null;
  createdAt: string;
  sourceId?: string;
  articlesFound?: number;
  articlesNew?: number;
  sourceRelation?: { name?: string | null };
  article?: { title?: string | null };
}

export default function AdminLogs() {
  const [type, setType] = useState<LogType>("errors");
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(
    async (nextType = type) => {
      setLoading(true);
      const res = await fetch(`/api/admin/logs?type=${nextType}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
      }
      setLoading(false);
    },
    [type]
  );

  useEffect(() => {
    loadLogs(type);
  }, [loadLogs, type]);

  async function toggleResolved(id: string, resolved: boolean) {
    const res = await fetch("/api/admin/logs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, resolved }),
    });
    if (res.ok) {
      setLogs((items) => items.map((item) => (item.id === id ? { ...item, resolved } : item)));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">System Logs</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Monitor errors, RSS fetches, and AI processing records.
        </p>
      </div>

      <div className="flex gap-2">
        {(["errors", "fetches", "ai"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setType(item)}
            className={`rounded-lg border px-4 py-2 text-sm font-medium ${
              type === item
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--card)] text-[var(--muted)]"
            }`}
          >
            {logTypeLabels[item]}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
        {loading ? (
          <div className="p-12 text-center text-sm text-[var(--muted)]">Loading...</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center">
            <CheckCircle className="mx-auto h-6 w-6 text-green-600" />
            <p className="mt-3 text-sm text-[var(--muted)]">No logs found.</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {logs.map((log) => (
              <div
                key={log.id}
                className="grid gap-3 px-5 py-4 lg:grid-cols-[140px_1fr_160px] lg:items-center"
              >
                <div className="text-sm text-[var(--muted)] capitalize">
                  {statusLabel(log.status || log.level, log.resolved)}
                </div>
                <div className="min-w-0">
                  <div className="line-clamp-1 font-medium">
                    {log.message || log.errorMessage || log.article?.title || "RSS fetch"}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {new Date(log.createdAt).toLocaleString()}
                    {typeof log.articlesNew === "number"
                      ? ` · ${log.articlesNew}/${log.articlesFound} new`
                      : ""}
                  </div>
                </div>
                {type === "errors" ? (
                  <button
                    type="button"
                    onClick={() => toggleResolved(log.id, !log.resolved)}
                    className="text-sm text-[var(--accent)]"
                  >
                    {log.resolved ? "Reopen" : "Mark resolved"}
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
