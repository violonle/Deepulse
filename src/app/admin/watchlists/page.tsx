"use client";

import { useState, useEffect } from "react";
import { Bell, Trash2 } from "lucide-react";

const translations = {
  en: {
    "watchlists.title": "Watchlists",
    "watchlists.manage": "Manage user watchlists",
    "watchlists.user": "User",
    "watchlists.keyword": "Keyword",
    "watchlists.type": "Type",
    "watchlists.notify": "Email Notify",
    "watchlists.createdAt": "Created At",
    "watchlists.actions": "Actions",
    "watchlists.delete": "Delete",
    "watchlists.noWatchlists": "No watchlists found",
  },
  zh: {
    "watchlists.title": "监控管理",
    "watchlists.manage": "管理用户监控列表",
    "watchlists.user": "用户",
    "watchlists.keyword": "关键词",
    "watchlists.type": "类型",
    "watchlists.notify": "邮件通知",
    "watchlists.createdAt": "创建时间",
    "watchlists.actions": "操作",
    "watchlists.delete": "删除",
    "watchlists.noWatchlists": "暂无监控",
  },
};

const typeLabels = {
  company: { en: "Company", zh: "公司" },
  topic: { en: "Topic", zh: "主题" },
  keyword: { en: "Keyword", zh: "关键词" },
};

type Locale = "en" | "zh";

interface WatchlistRow {
  id: string;
  userId?: string | null;
  keyword: string;
  type: string;
  notifyEmail: boolean;
  createdAt?: string | null;
  user?: { email?: string | null };
}

const getLocale = (): Locale => {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem("admin-locale");
    if (saved === "en" || saved === "zh") return saved;
  } catch {}
  return "en";
};

export default function AdminWatchlists() {
  const [locale, setLocale] = useState<Locale>("en");
  const [watchlists, setWatchlists] = useState<WatchlistRow[]>([]);
  const [loading, setLoading] = useState(true);

  const t = (key: string) =>
    translations[locale]?.[key as keyof typeof translations.en] ||
    translations.en[key as keyof typeof translations.en] ||
    key;

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        locale === "zh" ? "确定删除这条监控吗？" : "Are you sure you want to delete this watchlist?"
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/watchlist?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setWatchlists(watchlists.filter((w) => w.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete watchlist:", error);
    }
  };

  useEffect(() => {
    setLocale(getLocale());
    fetch("/api/admin/watchlist")
      .then((res) => res.json())
      .then((data) => {
        setWatchlists(data.watchlists || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const getTypeLabel = (type: string) => {
    const config = typeLabels[type as keyof typeof typeLabels];
    return config ? (locale === "zh" ? config.zh : config.en) : type;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("watchlists.title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("watchlists.manage")}</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[var(--accent)]" />
        </div>
      ) : watchlists.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)]">
            <Bell className="h-6 w-6 text-[var(--accent)]" />
          </div>
          <p className="text-[var(--muted)]">
            {locale === "zh" ? "暂无监控" : "No watchlists yet"}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <div className="grid grid-cols-12 border-b border-[var(--border)] bg-[var(--muted-soft)] px-6 py-3 text-xs font-medium tracking-wider text-[var(--muted)] uppercase">
            <div className="col-span-2">{t("watchlists.user")}</div>
            <div className="col-span-3">{t("watchlists.keyword")}</div>
            <div className="col-span-2">{t("watchlists.type")}</div>
            <div className="col-span-2">{t("watchlists.notify")}</div>
            <div className="col-span-2">{t("watchlists.createdAt")}</div>
            <div className="col-span-1">{t("watchlists.actions")}</div>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {watchlists.map((wl) => (
              <div
                key={wl.id}
                className="grid grid-cols-12 items-center px-6 py-4 hover:bg-[var(--muted-soft)]"
              >
                <div className="col-span-2 truncate">{wl.user?.email || wl.userId || "-"}</div>
                <div className="col-span-3 font-medium">{wl.keyword}</div>
                <div className="col-span-2">
                  <span className="rounded-full bg-[var(--muted-soft)] px-2.5 py-1 text-xs font-medium">
                    {getTypeLabel(wl.type)}
                  </span>
                </div>
                <div className="col-span-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${wl.notifyEmail ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"}`}
                  >
                    {wl.notifyEmail
                      ? locale === "zh"
                        ? "是"
                        : "Yes"
                      : locale === "zh"
                        ? "否"
                        : "No"}
                  </span>
                </div>
                <div className="col-span-2 text-sm text-[var(--muted)]">
                  {wl.createdAt ? new Date(wl.createdAt).toLocaleDateString() : "-"}
                </div>
                <div className="col-span-1">
                  <button
                    onClick={() => handleDelete(wl.id)}
                    className="rounded p-1 text-red-400 hover:text-red-600"
                    title={t("watchlists.delete")}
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
