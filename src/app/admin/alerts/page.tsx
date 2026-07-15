"use client";

import { useCallback, useEffect, useState } from "react";

interface AlertRow {
  id: string;
  alertType: string;
  enabled: boolean;
  createdAt: string;
  user: { email: string };
  watchlist: { type: string; keyword: string };
  _count?: { deliveries: number };
}

interface AlertDeliveryRow {
  id: string;
  status: string;
  channel: string;
  createdAt: string;
  sentAt?: string | null;
  errorMessage?: string | null;
  user: { email: string };
  alertRule: { alertType: string; watchlist: { keyword: string } };
  signal?: { slug: string; article: { title: string } } | null;
  report?: { trend: { name: string; slug: string } } | null;
}

const alertTypeLabels: Record<string, string> = {
  major_event: "Major event",
  momentum_change: "Momentum change",
  report_ready: "Report ready",
  trend_spike: "Trend spike",
  funding: "Funding",
  partnership: "Partnership",
  product_launch: "Product launch",
  regulation: "Regulation",
  acquisition: "Acquisition",
};

const deliveryStatusLabels: Record<string, string> = {
  pending: "Pending",
  sent: "Sent",
  failed: "Failed",
  skipped: "Skipped",
};

export default function AdminAlertsPage() {
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [deliveries, setDeliveries] = useState<AlertDeliveryRow[]>([]);
  const [enabled, setEnabled] = useState("");
  const [alertType, setAlertType] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const fetchAlerts = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "50",
      includeDeliveries: "1",
    });
    if (enabled) params.set("enabled", enabled);
    if (alertType) params.set("alertType", alertType);

    const res = await fetch(`/api/admin/alerts?${params}`);
    const data = await res.json();
    setAlerts(data.alertRules || []);
    setDeliveries(data.deliveries || []);
    setTotalPages(data.pagination?.totalPages || 1);
  }, [page, enabled, alertType]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  async function toggleAlert(alert: AlertRow) {
    const res = await fetch("/api/admin/alerts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: alert.id, enabled: !alert.enabled }),
    });
    if (res.ok) {
      setAlerts((current) =>
        current.map((item) => (item.id === alert.id ? { ...item, enabled: !item.enabled } : item))
      );
    }
  }

  async function evaluateAlerts() {
    setBusy("evaluate");
    setMessage("");
    try {
      const res = await fetch("/api/admin/alerts/evaluate", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setMessage(
          `Evaluated ${data.rulesEvaluated || 0} rules and created ${data.pendingDeliveries || 0} pending deliveries.`
        );
        await fetchAlerts();
      } else {
        setMessage(data.error || "Failed to evaluate alert rules.");
      }
    } finally {
      setBusy("");
    }
  }

  async function deliverAlerts() {
    setBusy("deliver");
    setMessage("");
    try {
      const res = await fetch("/api/admin/alerts/deliver", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ limit: 25 }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(
          `Delivery complete: ${data.sent || 0} sent, ${data.failed || 0} failed, ${data.skipped || 0} skipped.`
        );
        await fetchAlerts();
      } else {
        setMessage(data.error || "Failed to deliver alerts.");
      }
    } finally {
      setBusy("");
    }
  }

  async function deleteAlert(id: string) {
    if (!confirm("Delete this alert rule?")) return;
    const res = await fetch(`/api/admin/alerts?id=${id}`, { method: "DELETE" });
    if (res.ok) setAlerts((current) => current.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Alert Rules</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Manage alert rules for user watchlists.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <select
          value={enabled}
          onChange={(event) => {
            setPage(1);
            setEnabled(event.target.value);
          }}
          className="h-10 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="true">Enabled</option>
          <option value="false">Disabled</option>
        </select>
        <select
          value={alertType}
          onChange={(event) => {
            setPage(1);
            setAlertType(event.target.value);
          }}
          className="h-10 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
        >
          <option value="">All alert types</option>
          {Object.entries(alertTypeLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button
          onClick={evaluateAlerts}
          disabled={busy !== ""}
          className="h-10 rounded-md border border-[var(--foreground)] px-4 text-sm disabled:opacity-50"
        >
          {busy === "evaluate" ? "Evaluating..." : "Evaluate rules"}
        </button>
        <button
          onClick={deliverAlerts}
          disabled={busy !== ""}
          className="h-10 rounded-md bg-[var(--foreground)] px-4 text-sm text-[var(--background)] disabled:opacity-50"
        >
          {busy === "deliver" ? "Delivering..." : "Deliver pending alerts"}
        </button>
      </div>

      {message && <p className="text-sm text-[var(--muted)]">{message}</p>}

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
        {alerts.length === 0 ? (
          <div className="p-12 text-center text-sm text-[var(--muted)]">No alert rules found.</div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="grid gap-4 px-5 py-4 lg:grid-cols-[1fr_180px_160px_140px] lg:items-center"
              >
                <div>
                  <div className="font-medium">{alert.watchlist.keyword}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {alert.watchlist.type} · {alert.user.email}
                  </div>
                </div>
                <div className="text-sm text-[var(--muted)] uppercase">
                  {alertTypeLabels[alert.alertType] || alert.alertType}
                  <div className="mt-1 text-xs normal-case">
                    {alert._count?.deliveries || 0} deliveries
                  </div>
                </div>
                <button
                  onClick={() => toggleAlert(alert)}
                  className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${
                    alert.enabled ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {alert.enabled ? "Enabled" : "Disabled"}
                </button>
                <button
                  onClick={() => deleteAlert(alert.id)}
                  className="text-left text-sm text-red-500"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-sm text-[var(--muted)]">
        <button
          onClick={() => setPage((current) => Math.max(current - 1, 1))}
          disabled={page <= 1}
          className="rounded-md border border-[var(--border)] px-3 py-2 disabled:opacity-50"
        >
          Previous
        </button>
        <span>
          Page {page} / {totalPages}
        </span>
        <button
          onClick={() => setPage((current) => Math.min(current + 1, totalPages))}
          disabled={page >= totalPages}
          className="rounded-md border border-[var(--border)] px-3 py-2 disabled:opacity-50"
        >
          Next
        </button>
      </div>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
        <div className="border-b border-[var(--border)] px-5 py-4">
          <h2 className="text-sm font-semibold tracking-[0.12em] uppercase">Recent Deliveries</h2>
        </div>
        {deliveries.length === 0 ? (
          <div className="p-8 text-sm text-[var(--muted)]">No alert deliveries found.</div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {deliveries.map((delivery) => (
              <div
                key={delivery.id}
                className="grid gap-3 px-5 py-4 text-sm lg:grid-cols-[1fr_130px_160px]"
              >
                <div>
                  <div className="font-medium">
                    {delivery.signal?.article.title ||
                      delivery.report?.trend.name ||
                      delivery.alertRule.watchlist.keyword}
                  </div>
                  <div className="mt-1 text-xs text-[var(--muted)]">
                    {delivery.user.email} ·{" "}
                    {alertTypeLabels[delivery.alertRule.alertType] || delivery.alertRule.alertType}
                  </div>
                  {delivery.errorMessage && (
                    <div className="mt-1 text-xs text-[var(--risk)]">{delivery.errorMessage}</div>
                  )}
                </div>
                <div className="text-[var(--muted)]">
                  {deliveryStatusLabels[delivery.status] || delivery.status}
                </div>
                <div className="text-xs text-[var(--muted)]">
                  {new Date(delivery.sentAt || delivery.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
