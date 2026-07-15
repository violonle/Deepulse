"use client";

import { useCallback, useEffect, useState } from "react";

interface ReportRow {
  id: string;
  period: string;
  summary: string;
  keyEvents?: string[] | null;
  keyCompanies?: string[] | null;
  trendScore?: number | null;
  futureOutlook?: string | null;
  createdAt: string;
  trend: { id: string; name: string; slug: string };
}

interface TrendOption {
  id: string;
  name: string;
}

const periodLabels: Record<string, string> = {
  seven_days: "7 days",
  thirty_days: "30 days",
  ninety_days: "90 days",
  one_eighty_days: "180 days",
};

export default function AdminReportsPage() {
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [trends, setTrends] = useState<TrendOption[]>([]);
  const [editing, setEditing] = useState<ReportRow | null>(null);
  const [period, setPeriod] = useState("");
  const [trendId, setTrendId] = useState("");
  const [generateTrendId, setGenerateTrendId] = useState("");
  const [generatePeriod, setGeneratePeriod] = useState("thirty_days");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [message, setMessage] = useState("");
  const [generating, setGenerating] = useState(false);

  const fetchReports = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page), limit: "50" });
    if (period) params.set("period", period);
    if (trendId) params.set("trendId", trendId);
    const res = await fetch(`/api/admin/reports?${params}`);
    const data = await res.json();
    setReports(data.reports || []);
    setTrends(data.trends || []);
    setTotalPages(data.pagination?.totalPages || 1);
  }, [page, period, trendId]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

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

  async function generateReport(event: React.FormEvent) {
    event.preventDefault();
    if (!generateTrendId) return;
    setGenerating(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/reports/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trendId: generateTrendId, period: generatePeriod }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(`Generated a report for ${data.report.trendName}.`);
        await fetchReports();
      } else {
        setMessage(data.error || "Failed to generate report.");
      }
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Trend Reports</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Edit or delete imported and generated trend reports.
        </p>
      </div>

      <form
        onSubmit={generateReport}
        className="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 md:grid-cols-[1fr_180px_150px]"
      >
        <select
          value={generateTrendId}
          onChange={(event) => setGenerateTrendId(event.target.value)}
          className="h-10 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
        >
          <option value="">Select a trend</option>
          {trends.map((trend) => (
            <option key={trend.id} value={trend.id}>
              {trend.name}
            </option>
          ))}
        </select>
        <select
          value={generatePeriod}
          onChange={(event) => setGeneratePeriod(event.target.value)}
          className="h-10 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
        >
          {Object.entries(periodLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button
          disabled={generating || !generateTrendId}
          className="h-10 rounded-md bg-[var(--foreground)] px-4 text-sm text-[var(--background)] disabled:opacity-50"
        >
          {generating ? "Generating..." : "Generate report"}
        </button>
      </form>

      <div className="flex flex-wrap gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <select
          value={period}
          onChange={(event) => {
            setPage(1);
            setPeriod(event.target.value);
          }}
          className="h-10 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
        >
          <option value="">All periods</option>
          {Object.entries(periodLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          value={trendId}
          onChange={(event) => {
            setPage(1);
            setTrendId(event.target.value);
          }}
          className="h-10 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
        >
          <option value="">All trends</option>
          {trends.map((trend) => (
            <option key={trend.id} value={trend.id}>
              {trend.name}
            </option>
          ))}
        </select>
      </div>

      {message && <p className="text-sm text-[var(--muted)]">{message}</p>}

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
        {reports.length === 0 ? (
          <div className="p-12 text-center text-sm text-[var(--muted)]">
            No trend reports found.
          </div>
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
                <div className="text-sm text-[var(--muted)]">
                  {periodLabels[report.period] || report.period}
                </div>
                <div className="text-sm text-[var(--muted)]">
                  <p className="line-clamp-2">{report.summary}</p>
                  <div className="mt-1 text-xs">
                    {report.trendScore
                      ? `Trend score ${Math.round(report.trendScore)}`
                      : "No score"}
                    {Array.isArray(report.keyCompanies) && report.keyCompanies.length > 0
                      ? ` · ${report.keyCompanies.slice(0, 3).join(", ")}`
                      : ""}
                  </div>
                </div>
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
                {Object.entries(periodLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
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
                placeholder="Outlook"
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
