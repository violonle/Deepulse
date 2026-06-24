"use client";

import { useState, useEffect } from "react";
import { Zap, TrendingUp, Clock, RefreshCcw } from "lucide-react";

const translations = {
  en: {
    "signals.title": "Signals",
    "signals.browseSignals": "Browse AI-generated intelligence signals",
    "signals.latest": "Latest",
    "signals.trending": "Trending",
    "signals.noSignals": "No signals yet",
  },
  zh: {
    "signals.title": "信号管理",
    "signals.browseSignals": "浏览 AI 生成的智能信号",
    "signals.latest": "最新",
    "signals.trending": "热门",
    "signals.noSignals": "暂无信号",
  },
};

const categoryConfig: Record<string, { labelEn: string; labelZh: string }> = {
  ai: { labelEn: "AI", labelZh: "AI" },
  ev: { labelEn: "EV", labelZh: "电动车" },
  energy: { labelEn: "Energy", labelZh: "能源" },
  climate_tech: { labelEn: "Climate", labelZh: "气候科技" },
  robotics: { labelEn: "Robotics", labelZh: "机器人" },
  semiconductors: { labelEn: "Chips", labelZh: "芯片" },
  space: { labelEn: "Space", labelZh: "航天" },
};

type Locale = "en" | "zh";

interface AdminSignalRow {
  id: string;
  slug: string;
  category: string;
  overallScore: number;
  trendScore: number;
  createdAt: string;
  article?: {
    title?: string | null;
    source?: { name?: string | null };
  };
}

const getLocale = (): Locale => {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem("admin-locale");
    if (saved === "en" || saved === "zh") return saved;
  } catch {}
  return "en";
};

export default function AdminSignals() {
  const [locale, setLocale] = useState<Locale>("en");
  const [signalType, setSignalType] = useState<"latest" | "trending">("latest");
  const [signals, setSignals] = useState<AdminSignalRow[]>([]);
  const [loading, setLoading] = useState(true);

  const t = (key: string) =>
    translations[locale]?.[key as keyof typeof translations.en] ||
    translations.en[key as keyof typeof translations.en] ||
    key;

  useEffect(() => {
    setLocale(getLocale());
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch(signalType === "latest" ? "/api/admin/signals/latest" : "/api/admin/signals/trending")
      .then((res) => res.json())
      .then((data) => {
        setSignals(data.signals || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [signalType]);

  const getCategoryLabel = (key: string) => {
    const cat = categoryConfig[key];
    if (!cat) return key;
    return locale === "zh" ? cat.labelZh : cat.labelEn;
  };

  const updateCategory = async (id: string, category: string) => {
    const res = await fetch(`/api/admin/signals/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category }),
    });
    if (res.ok) {
      setSignals((items) => items.map((item) => (item.id === id ? { ...item, category } : item)));
    }
  };

  const regenerateSignal = async (id: string) => {
    if (
      !confirm(
        locale === "zh"
          ? "确定基于源文章重新生成这个信号吗？"
          : "Regenerate this signal from the source article?"
      )
    )
      return;
    const res = await fetch(`/api/admin/signals/${id}/regenerate`, { method: "POST" });
    if (res.ok) {
      setSignals((items) => items.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("signals.title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("signals.browseSignals")}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSignalType("latest")}
          className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-all ${
            signalType === "latest"
              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
              : "border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:bg-[var(--muted-soft)]"
          }`}
        >
          {t("signals.latest")}
        </button>
        <button
          onClick={() => setSignalType("trending")}
          className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-all ${
            signalType === "trending"
              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
              : "border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:bg-[var(--muted-soft)]"
          }`}
        >
          {t("signals.trending")}
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[var(--accent)]" />
        </div>
      ) : signals.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)]">
            <Zap className="h-6 w-6 text-[var(--accent)]" />
          </div>
          <p className="text-[var(--muted)]">{t("signals.noSignals")}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <div className="divide-y divide-[var(--border)]">
            {signals.map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-[var(--muted-soft)]"
              >
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)]">
                  {signalType === "trending" ? (
                    <TrendingUp className="h-5 w-5 text-[var(--accent)]" />
                  ) : (
                    <Clock className="h-5 w-5 text-[var(--accent)]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <a
                    href={`/news/${s.slug}`}
                    className="truncate font-medium hover:text-[var(--link)]"
                  >
                    {s.article?.title?.substring(0, 70)}
                  </a>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">{s.article?.source?.name}</p>
                </div>
                <select
                  value={s.category}
                  onChange={(e) => updateCategory(s.id, e.target.value)}
                  className="rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-xs"
                >
                  {Object.keys(categoryConfig).map((category) => (
                    <option key={category} value={category}>
                      {getCategoryLabel(category)}
                    </option>
                  ))}
                </select>
                <div className="flex flex-col items-end gap-1">
                  <span className="font-mono text-sm font-semibold">
                    {Math.round(signalType === "trending" ? s.trendScore : s.overallScore)}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-[var(--muted)]">
                    <Clock className="h-3 w-3" />
                    {new Date(s.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => regenerateSignal(s.id)}
                  className="rounded p-2 text-[var(--muted)] hover:text-[var(--accent)]"
                  title={locale === "zh" ? "重新生成" : "Regenerate"}
                >
                  <RefreshCcw className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
