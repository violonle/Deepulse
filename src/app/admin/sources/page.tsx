"use client";

import { useEffect, useState } from "react";
import { Rss, Trash2 } from "lucide-react";

interface SourceRow {
  id: string;
  name: string;
  rssUrl: string;
  homepageUrl: string;
  language: string;
  active: boolean;
  lastFetchedAt?: string | null;
  _count?: { articles: number };
}

export default function AdminSources() {
  const [sources, setSources] = useState<SourceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", rssUrl: "", homepageUrl: "", language: "en" });

  async function loadSources() {
    setLoading(true);
    const res = await fetch("/api/admin/sources");
    if (res.ok) {
      const data = await res.json();
      setSources(data.sources || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadSources();
  }, []);

  async function createSource(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/sources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ name: "", rssUrl: "", homepageUrl: "", language: "en" });
      await loadSources();
    }
    setSaving(false);
  }

  async function updateSource(id: string, data: Partial<SourceRow>) {
    const res = await fetch(`/api/admin/sources/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      setSources((items) => items.map((item) => (item.id === id ? { ...item, ...data } : item)));
    }
  }

  async function deleteSource(id: string) {
    if (!confirm("Delete this source and all of its articles?")) return;
    const res = await fetch(`/api/admin/sources/${id}`, { method: "DELETE" });
    if (res.ok) setSources((items) => items.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Sources</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Manage RSS ingestion sources.</p>
      </div>

      <form
        onSubmit={createSource}
        className="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 lg:grid-cols-5"
      >
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Name"
          className="rounded border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
        />
        <input
          value={form.rssUrl}
          onChange={(e) => setForm({ ...form, rssUrl: e.target.value })}
          placeholder="RSS URL"
          className="rounded border border-[var(--border)] bg-transparent px-3 py-2 text-sm lg:col-span-2"
        />
        <input
          value={form.homepageUrl}
          onChange={(e) => setForm({ ...form, homepageUrl: e.target.value })}
          placeholder="Homepage URL"
          className="rounded border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={saving || !form.name || !form.rssUrl}
          className="rounded bg-[var(--foreground)] px-4 py-2 text-sm font-medium text-[var(--background)] disabled:opacity-50"
        >
          {saving ? "Saving..." : "Add source"}
        </button>
      </form>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
        {loading ? (
          <div className="p-12 text-center text-sm text-[var(--muted)]">Loading...</div>
        ) : sources.length === 0 ? (
          <div className="p-12 text-center">
            <Rss className="mx-auto h-6 w-6 text-[var(--accent)]" />
            <p className="mt-3 text-sm text-[var(--muted)]">No sources configured.</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {sources.map((source) => (
              <div
                key={source.id}
                className="grid gap-4 px-5 py-4 lg:grid-cols-[1.2fr_2fr_90px_90px_120px] lg:items-center"
              >
                <div>
                  <div className="font-medium">{source.name}</div>
                  <div className="text-xs text-[var(--muted)]">{source.homepageUrl || "-"}</div>
                </div>
                <div className="truncate text-sm text-[var(--muted)]">{source.rssUrl}</div>
                <div className="text-sm text-[var(--muted)]">
                  {source._count?.articles || 0} articles
                </div>
                <button
                  type="button"
                  onClick={() => updateSource(source.id, { active: !source.active })}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    source.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {source.active ? "Active" : "Paused"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteSource(source.id)}
                  className="inline-flex items-center gap-1 text-sm text-red-500 hover:text-red-700"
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
