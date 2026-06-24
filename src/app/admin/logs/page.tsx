"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle } from "lucide-react";

type LogType = "errors" | "fetches" | "ai";

const logTypeLabels: Record<LogType, string> = {
  errors: "错误",
  fetches: "抓取",
  ai: "AI 处理",
};

const statusLabel = (value?: string, resolved?: boolean) => {
  const key = value || (resolved ? "resolved" : "open");
  const labels: Record<string, string> = {
    completed: "已完成",
    failed: "失败",
    pending: "待处理",
    open: "未解决",
    resolved: "已解决",
    info: "信息",
    error: "错误",
    warn: "警告",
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
        <h1 className="text-2xl font-semibold tracking-tight">系统日志</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">监控错误、RSS 抓取和 AI 处理记录。</p>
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
          <div className="p-12 text-center text-sm text-[var(--muted)]">加载中...</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center">
            <CheckCircle className="mx-auto h-6 w-6 text-green-600" />
            <p className="mt-3 text-sm text-[var(--muted)]">暂无日志。</p>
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
                    {log.message || log.errorMessage || log.article?.title || "RSS 抓取"}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {new Date(log.createdAt).toLocaleString()}
                    {typeof log.articlesNew === "number"
                      ? ` · 新增 ${log.articlesNew}/${log.articlesFound}`
                      : ""}
                  </div>
                </div>
                {type === "errors" ? (
                  <button
                    type="button"
                    onClick={() => toggleResolved(log.id, !log.resolved)}
                    className="text-sm text-[var(--accent)]"
                  >
                    {log.resolved ? "重新打开" : "标记已解决"}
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
