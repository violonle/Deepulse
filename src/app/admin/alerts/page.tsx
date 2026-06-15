"use client";

import { useEffect, useState } from "react";

interface AlertRow {
  id: string;
  alertType: string;
  enabled: boolean;
  createdAt: string;
  user: { email: string };
  watchlist: { type: string; keyword: string };
}

export default function AdminAlertsPage() {
  const [alerts, setAlerts] = useState<AlertRow[]>([]);

  async function fetchAlerts() {
    const res = await fetch("/api/admin/alerts");
    const data = await res.json();
    setAlerts(data.alertRules || []);
  }

  useEffect(() => {
    fetchAlerts();
  }, []);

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

  async function deleteAlert(id: string) {
    if (!confirm("Delete this alert rule?")) return;
    const res = await fetch(`/api/admin/alerts?id=${id}`, { method: "DELETE" });
    if (res.ok) setAlerts((current) => current.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Alert Rules</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Manage user watchlist alert rules.</p>
      </div>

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
                  {alert.alertType.replaceAll("_", " ")}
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
    </div>
  );
}
