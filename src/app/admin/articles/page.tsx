"use client";

import { useCallback, useEffect, useState } from "react";
import { Clock, RefreshCcw, Trash2, Check, X } from "lucide-react";

interface SignalInfo {
  id: string;
  status: "draft" | "pending_review" | "published" | "archived";
  overallScore: number;
  category: string;
}

interface ArticleRow {
  id: string;
  title: string;
  url: string;
  status: "pending" | "processed" | "failed";
  errorMessage?: string | null;
  createdAt: string;
  source?: { name?: string | null };
  signal?: SignalInfo | null;
}

const filters = ["all", "pending", "processed", "failed"] as const;

const filterLabels: Record<(typeof filters)[number], string> = {
  all: "All",
  pending: "Pending",
  processed: "Processed",
  failed: "Failed",
};

const articleStatusLabels: Record<ArticleRow["status"], string> = {
  pending: "Pending",
  processed: "Processed",
  failed: "Failed",
};

const statusLabels: Record<string, { label: string; color: string }> = {
  draft: { label: "Hidden", color: "text-gray-500" },
  pending_review: { label: "Pending review", color: "text-yellow-600" },
  published: { label: "Published", color: "text-green-600" },
  archived: { label: "Archived", color: "text-red-500" },
};

export default function AdminArticles() {
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [status, setStatus] = useState<(typeof filters)[number]>("all");
  const [loading, setLoading] = useState(true);

  const loadArticles = useCallback(
    async (nextStatus = status) => {
      setLoading(true);
      const params = nextStatus === "all" ? "" : `?status=${nextStatus}`;
      const res = await fetch(`/api/admin/articles${params}`);
      if (res.ok) {
        const data = await res.json();
        setArticles(data.articles || []);
      }
      setLoading(false);
    },
    [status]
  );

  useEffect(() => {
    loadArticles(status);
  }, [loadArticles, status]);

  async function runAction(id: string, action: "retry" | "reprocess") {
    const res = await fetch(`/api/admin/articles/${id}/${action}`, { method: "POST" });
    if (res.ok) await loadArticles();
  }

  async function deleteArticle(id: string) {
    if (!confirm("Delete this article and its generated signal?")) return;
    const res = await fetch(`/api/admin/articles?id=${id}`, { method: "DELETE" });
    if (res.ok) setArticles((items) => items.filter((item) => item.id !== id));
  }

  async function publishSignal(signalId: string) {
    const res = await fetch(`/api/admin/signals/${signalId}/publish`, { method: "POST" });
    if (res.ok) {
      setArticles((items) =>
        items.map((item) =>
          item.signal?.id === signalId
            ? { ...item, signal: { ...item.signal!, status: "published" } }
            : item
        )
      );
    }
  }

  async function rejectSignal(signalId: string) {
    if (!confirm("Archive this signal? It will be hidden from the public feed.")) return;
    const res = await fetch(`/api/admin/signals/${signalId}/reject`, { method: "POST" });
    if (res.ok) {
      setArticles((items) =>
        items.map((item) =>
          item.signal?.id === signalId
            ? { ...item, signal: { ...item.signal!, status: "archived" } }
            : item
        )
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Articles</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Monitor imported articles, processing status, and generated signals.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setStatus(item)}
            className={`rounded-lg border px-4 py-2 text-sm font-medium capitalize ${
              status === item
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--card)] text-[var(--muted)]"
            }`}
          >
            {filterLabels[item]}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
        {loading ? (
          <div className="p-12 text-center text-sm text-[var(--muted)]">Loading...</div>
        ) : articles.length === 0 ? (
          <div className="p-12 text-center">
            <Clock className="mx-auto h-6 w-6 text-[var(--accent)]" />
            <p className="mt-3 text-sm text-[var(--muted)]">No articles found.</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {articles.map((article) => {
              const signalStatus = article.signal?.status;
              const statusInfo = statusLabels[signalStatus || "draft"] || statusLabels.draft;
              return (
                <div
                  key={article.id}
                  className="grid gap-3 px-5 py-4 lg:grid-cols-[1.5fr_100px_80px_100px_100px] lg:items-center"
                >
                  <div className="min-w-0">
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="line-clamp-1 font-medium hover:text-[var(--link)]"
                    >
                      {article.title}
                    </a>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                      <span>{article.source?.name || "-"}</span>
                      <span>·</span>
                      <span>{new Date(article.createdAt).toLocaleDateString()}</span>
                      {article.signal && (
                        <>
                          <span>·</span>
                          <span className="font-mono">
                            Score: {Math.round(article.signal.overallScore)}
                          </span>
                        </>
                      )}
                    </div>
                    {article.errorMessage && (
                      <div className="mt-1 text-xs text-red-500">{article.errorMessage}</div>
                    )}
                  </div>
                  <span className="text-sm text-[var(--muted)]">
                    {articleStatusLabels[article.status]}
                  </span>
                  {/* Signal status */}
                  <span className={`text-sm font-medium ${statusInfo.color}`}>
                    {article.signal ? statusInfo.label : "-"}
                  </span>
                  {/* Actions */}
                  <div className="flex gap-1">
                    {article.signal && article.signal.status !== "published" && (
                      <button
                        type="button"
                        onClick={() => publishSignal(article.signal!.id)}
                        className="inline-flex items-center gap-1 rounded p-1 text-green-600 hover:bg-green-50"
                        title="Publish"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                    {article.signal && article.signal.status !== "archived" && (
                      <button
                        type="button"
                        onClick={() => rejectSignal(article.signal!.id)}
                        className="inline-flex items-center gap-1 rounded p-1 text-red-500 hover:bg-red-50"
                        title="Archive"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        runAction(article.id, article.status === "failed" ? "retry" : "reprocess")
                      }
                      className="inline-flex items-center gap-1 text-sm text-[var(--accent)]"
                      title="Reprocess"
                    >
                      <RefreshCcw className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteArticle(article.id)}
                      className="inline-flex items-center gap-1 text-sm text-red-500"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
