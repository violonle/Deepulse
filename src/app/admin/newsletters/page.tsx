"use client";

import { useEffect, useState } from "react";
import { Mail, Trash2, Send, Calendar } from "lucide-react";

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

interface QueueStatus {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
}

const NEWSLETTER_TYPES = [
  { value: "daily_brief", label: "Daily Brief (Free)", schedule: "daily" },
  { value: "weekly_roundup", label: "Weekly Roundup (Free)", schedule: "weekly" },
  { value: "ai_daily", label: "AI Intelligence Daily (Premium)", schedule: "daily" },
  { value: "ev_daily", label: "EV Intelligence Daily (Premium)", schedule: "daily" },
  { value: "energy_weekly", label: "Energy Intelligence Weekly (Premium)", schedule: "weekly" },
  { value: "semiconductor_weekly", label: "Semiconductor Weekly (Premium)", schedule: "weekly" },
  { value: "space_weekly", label: "Space Weekly (Premium)", schedule: "weekly" },
];

const newsletterStatusLabels: Record<string, string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  sending: "Sending",
  sent: "Sent",
  failed: "Failed",
};

export default function AdminNewsletters() {
  const [newsletters, setNewsletters] = useState<NewsletterRow[]>([]);
  const [queueStatus, setQueueStatus] = useState<QueueStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function loadNewsletters() {
    setLoading(true);
    const res = await fetch("/api/admin/newsletters");
    if (res.ok) {
      const data = await res.json();
      setNewsletters(data.newsletters || []);
      setQueueStatus(data.queueStatus || null);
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

  async function triggerSingle(type: string) {
    setTriggering(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/newsletters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "trigger", type }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(`Queued ${type} (job: ${data.jobId}).`);
        setTimeout(loadNewsletters, 2000);
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch {
      setMessage("Failed to trigger newsletter.");
    }
    setTriggering(false);
  }

  async function scheduleAll(schedule: "daily" | "weekly") {
    setTriggering(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/newsletters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: `schedule-${schedule}` }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(`Scheduled ${data.scheduled} newsletters and skipped ${data.skipped}.`);
        setTimeout(loadNewsletters, 2000);
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch {
      setMessage("Failed to schedule newsletters.");
    }
    setTriggering(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Newsletter Management</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Generate, schedule, and track newsletter deliveries.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="text-sm font-semibold tracking-[0.12em] uppercase">Quick Send</h2>
          <div className="mt-4 space-y-2">
            {NEWSLETTER_TYPES.map((nt) => (
              <button
                key={nt.value}
                type="button"
                disabled={triggering}
                onClick={() => triggerSingle(nt.value)}
                className="flex w-full items-center justify-between rounded border border-[var(--border)] px-3 py-2 text-left text-sm transition hover:border-[var(--border-strong)] disabled:opacity-50"
              >
                <span>{nt.label}</span>
                <Send className="h-3.5 w-3.5 text-[var(--muted)]" />
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="text-sm font-semibold tracking-[0.12em] uppercase">Batch Scheduling</h2>
          <div className="mt-4 space-y-3">
            <button
              type="button"
              disabled={triggering}
              onClick={() => scheduleAll("daily")}
              className="flex w-full items-center gap-2 rounded bg-[var(--foreground)] px-4 py-2.5 text-sm font-medium text-[var(--background)] transition hover:opacity-90 disabled:opacity-50"
            >
              <Calendar className="h-4 w-4" />
              Schedule Premium Daily (AI + EV)
            </button>
            <button
              type="button"
              disabled={triggering}
              onClick={() => scheduleAll("weekly")}
              className="flex w-full items-center gap-2 rounded border border-[var(--border)] px-4 py-2.5 text-sm font-medium transition hover:border-[var(--border-strong)] disabled:opacity-50"
            >
              <Calendar className="h-4 w-4" />
              Schedule Premium Weekly (Energy + Semiconductors + Space)
            </button>
          </div>

          {queueStatus && (
            <div className="mt-6 border-t border-[var(--border)] pt-4">
              <h3 className="text-xs font-semibold tracking-[0.12em] text-[var(--muted)] uppercase">
                Queue Status
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div>Waiting: {queueStatus.waiting}</div>
                <div>Active: {queueStatus.active}</div>
                <div>Completed: {queueStatus.completed}</div>
                <div>Failed: {queueStatus.failed}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {message && (
        <div className="rounded border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm">
          {message}
        </div>
      )}

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
        <div className="border-b border-[var(--border)] px-5 py-3">
          <h2 className="text-sm font-semibold tracking-[0.12em] uppercase">History</h2>
        </div>
        {loading ? (
          <div className="p-12 text-center text-sm text-[var(--muted)]">Loading...</div>
        ) : newsletters.length === 0 ? (
          <div className="p-12 text-center">
            <Mail className="mx-auto h-6 w-6 text-[var(--accent)]" />
            <p className="mt-3 text-sm text-[var(--muted)]">No newsletters found.</p>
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
                      {newsletterStatusLabels[status] || status}
                    </option>
                  ))}
                </select>
                <div className="text-sm text-[var(--muted)]">
                  {newsletter.recipientCount} recipients
                </div>
                <div className="text-sm text-[var(--muted)]">
                  Open rate {newsletter.openRate ?? 0}% · Click rate {newsletter.clickRate ?? 0}%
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
