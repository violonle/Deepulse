"use client";

import { useEffect, useState } from "react";

interface ReportRow {
  id: string;
  period: string;
  summary: string;
  futureOutlook?: string | null;
  createdAt: string;
  trend: { name: string; slug: string };
}

export default function AdminReportsPage() {
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [editing, setEditing] = useState<ReportRow | null>(null);

  async function fetchReports() {
    const res = await fetch("/api/admin/reports");
    const data = await res.json();
    setReports(data.reports || []);
  }

  useEffect(() => {
    fetchReports();
  }, []);

  async function saveReport() {
    if (!editing) return;
    const res = await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      setEditing(null);
      fetchReports();
    }
  }

  async function deleteReport(id: string) {
    if (!confirm("Delete this trend report?")) return;
    const res = await fetch(`/api/admin/reports?id=${id}`, { method: "DELETE" });
    if (res.ok) setReports((current) => current.filter((report) => report.id !== id));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Trend Reports</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Edit or delete imported/generated trend reports.
        </p>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
        {reports.length === 0 ? (
          <div className="p-12 text-center text-sm text-[var(--muted)]">No reports found.</div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {reports.map((report) => (
              <div
                key={report.id}
                className="grid gap-4 px-5 py-4 lg:grid-cols-[160px_120px_1fr_140px] lg:items-center"
              >
                <div>
                  <div className="font-medium">{report.trend.name}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {new Date(report.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-sm text-[var(--muted)] uppercase">{report.period}</div>
                <p className="line-clamp-2 text-sm text-[var(--muted)]">{report.summary}</p>
                <div className="flex gap-3 text-sm">
                  <button onClick={() => setEditing(report)} className="text-[var(--accent)]">
                    Edit
                  </button>
                  <button onClick={() => deleteReport(report.id)} className="text-red-500">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
            <h2 className="text-lg font-semibold">Edit Report</h2>
            <div className="mt-4 space-y-3">
              <select
                value={editing.period}
                onChange={(e) => setEditing({ ...editing, period: e.target.value })}
                className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
              <textarea
                value={editing.summary}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                rows={5}
                className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
              />
              <textarea
                value={editing.futureOutlook || ""}
                onChange={(e) => setEditing({ ...editing, futureOutlook: e.target.value })}
                rows={3}
                placeholder="Future outlook"
                className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
              />
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setEditing(null)}
                className="rounded-md border border-[var(--border)] px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={saveReport}
                className="rounded-md bg-[var(--foreground)] px-4 py-2 text-sm text-[var(--background)]"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
