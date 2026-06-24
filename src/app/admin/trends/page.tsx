"use client";

import { useState, useEffect } from "react";
import { Edit2, TrendingUp, Trash2, Search } from "lucide-react";

const translations = {
  en: {
    "trends.title": "Trends",
    "trends.manage": "Manage industry trends",
    "trends.name": "Name",
    "trends.category": "Category",
    "trends.signalCount": "Signal Count",
    "trends.momentum": "Momentum",
    "trends.active": "Active",
    "trends.actions": "Actions",
    "trends.delete": "Delete",
    "trends.noTrends": "No trends found",
    searchPlaceholder: "Search trends",
  },
  zh: {
    "trends.title": "趋势管理",
    "trends.manage": "管理行业趋势",
    "trends.name": "名称",
    "trends.category": "分类",
    "trends.signalCount": "信号数量",
    "trends.momentum": "动量",
    "trends.active": "活跃",
    "trends.actions": "操作",
    "trends.delete": "删除",
    "trends.noTrends": "暂无趋势",
    searchPlaceholder: "搜索趋势",
  },
};

const categoryLabels: Record<string, { en: string; zh: string }> = {
  ai: { en: "AI", zh: "人工智能" },
  ev: { en: "EV", zh: "新能源汽车" },
  energy: { en: "Energy", zh: "能源" },
  climate_tech: { en: "Climate Tech", zh: "气候科技" },
  robotics: { en: "Robotics", zh: "机器人" },
  semiconductors: { en: "Semiconductors", zh: "半导体" },
  space: { en: "Space", zh: "航天" },
};

type Locale = "en" | "zh";

interface TrendRow {
  id: string;
  name: string;
  category?: string | null;
  signalCount?: number | null;
  momentumScore?: number | null;
  isActive: boolean;
}

const getLocale = (): Locale => {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem("admin-locale");
    if (saved === "en" || saved === "zh") return saved;
  } catch {}
  return "en";
};

export default function AdminTrends() {
  const [locale, setLocale] = useState<Locale>("en");
  const [trends, setTrends] = useState<TrendRow[]>([]);
  const [loading, setLoading] = useState(true);

  const t = (key: string) =>
    translations[locale]?.[key as keyof typeof translations.en] ||
    translations.en[key as keyof typeof translations.en] ||
    key;

  const handleToggleActive = async (trendId: string, currentActive: boolean) => {
    try {
      const res = await fetch("/api/admin/trends", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trendId, isActive: !currentActive }),
      });
      if (res.ok) {
        setTrends(trends.map((t) => (t.id === trendId ? { ...t, isActive: !currentActive } : t)));
      }
    } catch (error) {
      console.error("Failed to update trend:", error);
    }
  };

  const handleEdit = async (trend: TrendRow) => {
    const name = prompt(locale === "zh" ? "趋势名称" : "Trend name", trend.name);
    if (!name) return;
    const category = prompt(
      locale === "zh" ? "分类 slug（可留空）" : "Category slug (optional)",
      trend.category || ""
    );
    const res = await fetch("/api/admin/trends", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trendId: trend.id, name, category }),
    });
    if (res.ok) {
      setTrends((items) =>
        items.map((item) => (item.id === trend.id ? { ...item, name, category } : item))
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        locale === "zh" ? "确定删除这个趋势吗？" : "Are you sure you want to delete this trend?"
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/trends?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setTrends(trends.filter((t) => t.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete trend:", error);
    }
  };

  useEffect(() => {
    setLocale(getLocale());
    fetch("/api/admin/trends")
      .then((res) => res.json())
      .then((data) => {
        setTrends(data.trends || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const getCategoryLabel = (key: string | null) => {
    if (!key) return "-";
    const cat = categoryLabels[key];
    return cat ? (locale === "zh" ? cat.zh : cat.en) : key;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("trends.title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("trends.manage")}</p>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] py-2.5 pr-4 pl-10 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[var(--accent)]" />
        </div>
      ) : trends.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)]">
            <TrendingUp className="h-6 w-6 text-[var(--accent)]" />
          </div>
          <p className="text-[var(--muted)]">{locale === "zh" ? "暂无趋势" : "No trends yet"}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <div className="grid grid-cols-12 border-b border-[var(--border)] bg-[var(--muted-soft)] px-6 py-3 text-xs font-medium tracking-wider text-[var(--muted)] uppercase">
            <div className="col-span-3">{t("trends.name")}</div>
            <div className="col-span-2">{t("trends.category")}</div>
            <div className="col-span-2">{t("trends.signalCount")}</div>
            <div className="col-span-2">{t("trends.momentum")}</div>
            <div className="col-span-1">{t("trends.active")}</div>
            <div className="col-span-2">{t("trends.actions")}</div>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {trends.map((trend) => (
              <div
                key={trend.id}
                className="grid grid-cols-12 items-center px-6 py-4 hover:bg-[var(--muted-soft)]"
              >
                <div className="col-span-3 font-medium">{trend.name}</div>
                <div className="col-span-2">
                  <span className="rounded-full bg-[var(--muted-soft)] px-2.5 py-1 text-xs font-medium">
                    {getCategoryLabel(trend.category ?? null)}
                  </span>
                </div>
                <div className="col-span-2 text-[var(--muted)]">{trend.signalCount || 0}</div>
                <div className="col-span-2">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-16 overflow-hidden rounded-full bg-[var(--muted-soft)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${(trend.momentumScore || 0) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm">{Math.round((trend.momentumScore || 0) * 100)}%</span>
                  </div>
                </div>
                <div className="col-span-1">
                  <button
                    onClick={() => handleToggleActive(trend.id, trend.isActive)}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      trend.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {trend.isActive
                      ? locale === "zh"
                        ? "是"
                        : "Yes"
                      : locale === "zh"
                        ? "否"
                        : "No"}
                  </button>
                </div>
                <div className="col-span-2 flex gap-1">
                  <button
                    onClick={() => handleEdit(trend)}
                    className="rounded p-1 text-[var(--muted)] hover:text-[var(--accent)]"
                    title={locale === "zh" ? "编辑" : "Edit"}
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(trend.id)}
                    className="rounded p-1 text-red-400 hover:text-red-600"
                    title={t("trends.delete")}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
