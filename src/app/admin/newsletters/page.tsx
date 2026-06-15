"use client";

import { useEffect, useState } from "react";
import { Mail, Trash2 } from "lucide-react";

interface NewsletterRow {
  id: string;
  name: string;
  type: string;
  status: string;
  recipientCount: number;
  openRate?: number | null;
  clickRate?: number | null;
  createdAt: string;
}

export default function AdminNewsletters() {
  const [newsletters, setNewsletters] = useState<NewsletterRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadNewsletters() {
    setLoading(true);
    const res = await fetch("/api/admin/newsletters");
    if (res.ok) {
      const data = await res.json();
      setNewsletters(data.newsletters || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadNewsletters();
  }, []);

  async function updateStatus(id: string, status: string) {
    const res = await fetch("/api/admin/newsletters", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok)
      setNewsletters((items) => items.map((item) => (item.id === id ? { ...item, status } : item)));
  }

  async function deleteNewsletter(id: string) {
    if (!confirm("Delete this generated newsletter?")) return;
    const res = await fetch(`/api/admin/newsletters?id=${id}`, { method: "DELETE" });
    if (res.ok) setNewsletters((items) => items.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Newsletters</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Track generated campaigns and delivery stats.
        </p>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
        {loading ? (
          <div className="p-12 text-center text-sm text-[var(--muted)]">Loading...</div>
        ) : newsletters.length === 0 ? (
          <div className="p-12 text-center">
            <Mail className="mx-auto h-6 w-6 text-[var(--accent)]" />
            <p className="mt-3 text-sm text-[var(--muted)]">No newsletters yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {newsletters.map((newsletter) => (
              <div
                key={newsletter.id}
                className="grid gap-4 px-5 py-4 lg:grid-cols-[1fr_140px_140px_140px_100px] lg:items-center"
              >
                <div>
                  <div className="font-medium">{newsletter.name}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {newsletter.type} · {new Date(newsletter.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <select
                  value={newsletter.status}
                  onChange={(e) => updateStatus(newsletter.id, e.target.value)}
                  className="rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-sm"
                >
                  {["draft", "scheduled", "sending", "sent", "failed"].map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <div className="text-sm text-[var(--muted)]">
                  {newsletter.recipientCount} recipients
                </div>
                <div className="text-sm text-[var(--muted)]">
                  {newsletter.openRate ?? 0}% open · {newsletter.clickRate ?? 0}% click
                </div>
                <button
                  type="button"
                  onClick={() => deleteNewsletter(newsletter.id)}
                  className="text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
