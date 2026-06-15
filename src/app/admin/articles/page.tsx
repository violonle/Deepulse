"use client";

import { useCallback, useEffect, useState } from "react";
import { Clock, RefreshCcw, Trash2 } from "lucide-react";

interface ArticleRow {
  id: string;
  title: string;
  url: string;
  status: "pending" | "processed" | "failed";
  errorMessage?: string | null;
  createdAt: string;
  source?: { name?: string | null };
}

const filters = ["all", "pending", "processed", "failed"] as const;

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
    if (!confirm("Delete this article and generated signal?")) return;
    const res = await fetch(`/api/admin/articles?id=${id}`, { method: "DELETE" });
    if (res.ok) setArticles((items) => items.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Articles</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Monitor imported articles and processing status.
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
            {item}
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
            {articles.map((article) => (
              <div
                key={article.id}
                className="grid gap-4 px-5 py-4 lg:grid-cols-[1fr_120px_100px_220px] lg:items-center"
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
                  <div className="mt-1 text-xs text-[var(--muted)]">
                    {article.source?.name || "-"} ·{" "}
                    {new Date(article.createdAt).toLocaleDateString()}
                  </div>
                  {article.errorMessage && (
                    <div className="mt-1 text-xs text-red-500">{article.errorMessage}</div>
                  )}
                </div>
                <span className="text-sm text-[var(--muted)] capitalize">{article.status}</span>
                <button
                  type="button"
                  onClick={() =>
                    runAction(article.id, article.status === "failed" ? "retry" : "reprocess")
                  }
                  className="inline-flex items-center gap-1 text-sm text-[var(--accent)]"
                >
                  <RefreshCcw className="h-4 w-4" />
                  {article.status === "failed" ? "Retry" : "Reprocess"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteArticle(article.id)}
                  className="inline-flex items-center gap-1 text-sm text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
