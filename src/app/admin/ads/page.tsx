"use client";

import { useState, useEffect } from "react";
import { Megaphone, Eye, MousePointer, DollarSign, Trash2 } from "lucide-react";

const translations = {
  en: {
    "ads.title": "Advertisements",
    "ads.manageAds": "Manage advertisements and sponsorships",
    "ads.createNew": "Create Ad",
    "ads.totalAds": "Total Ads",
    "ads.active": "Active",
    "ads.totalImpressions": "Total Impressions",
    "ads.totalClicks": "Total Clicks",
    "ads.totalRevenue": "Total Revenue",
    "ads.noAds": "No advertisements yet",
    "ads.titleField": "Title",
    "ads.targetUrl": "Target URL",
    "ads.slot": "Slot",
    "ads.status": "Status",
    "ads.impressions": "Impressions",
    "ads.revenue": "Revenue",
    "ads.actions": "Actions",
    "ads.pause": "Pause",
    "ads.activate": "Activate",
  },
  zh: {
    "ads.title": "广告管理",
    "ads.manageAds": "管理广告和赞助",
    "ads.createNew": "创建广告",
    "ads.totalAds": "广告总数",
    "ads.active": "活跃",
    "ads.totalImpressions": "总曝光",
    "ads.totalClicks": "总点击",
    "ads.totalRevenue": "总收入",
    "ads.noAds": "暂无广告",
    "ads.titleField": "标题",
    "ads.targetUrl": "目标 URL",
    "ads.slot": "广告位",
    "ads.status": "状态",
    "ads.impressions": "曝光",
    "ads.revenue": "收入",
    "ads.actions": "操作",
    "ads.pause": "暂停",
    "ads.activate": "启用",
  },
};

type Locale = "en" | "zh";

const getLocale = (): Locale => {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem("admin-locale");
    if (saved === "en" || saved === "zh") return saved;
  } catch {}
  return "en";
};

interface AdData {
  id: string;
  title: string;
  slot: string;
  status: string;
  impressions: number;
  clicks: number;
  revenue: number;
}

export default function AdminAds() {
  const [locale, setLocale] = useState<Locale>("en");
  const [ads, setAds] = useState<AdData[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: "",
    slot: "SIDEBAR_TOP",
    type: "sponsor",
    targetUrl: "",
    sponsorName: "",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  });

  const t = (key: string) =>
    translations[locale]?.[key as keyof typeof translations.en] ||
    translations.en[key as keyof typeof translations.en] ||
    key;

  useEffect(() => {
    setLocale(getLocale());
    fetch("/api/admin/ads")
      .then((res) => res.json())
      .then((data) => {
        setAds(data.ads || []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  async function reloadAds() {
    const res = await fetch("/api/admin/ads");
    if (res.ok) {
      const data = await res.json();
      setAds(data.ads || []);
    }
  }

  async function createAd(event: React.FormEvent) {
    event.preventDefault();
    const res = await fetch("/api/admin/ads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, status: "draft" }),
    });
    if (res.ok) {
      setForm({ ...form, title: "", targetUrl: "", sponsorName: "" });
      await reloadAds();
    }
  }

  async function updateAd(id: string, data: Partial<AdData>) {
    const res = await fetch(`/api/admin/ads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      setAds((items) => items.map((item) => (item.id === id ? { ...item, ...data } : item)));
    }
  }

  async function deleteAd(id: string) {
    if (!confirm(locale === "zh" ? "确定删除这个广告吗？" : "Delete this advertisement?")) return;
    const res = await fetch(`/api/admin/ads/${id}`, { method: "DELETE" });
    if (res.ok) setAds((items) => items.filter((item) => item.id !== id));
  }

  const stats = {
    total: ads.length,
    active: ads.filter((a) => a.status === "active").length,
    impressions: ads.reduce((sum, a) => sum + a.impressions, 0),
    clicks: ads.reduce((sum, a) => sum + a.clicks, 0),
    revenue: ads.reduce((sum, a) => sum + a.revenue, 0),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("ads.title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("ads.manageAds")}</p>
      </div>

      <form
        onSubmit={createAd}
        className="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 lg:grid-cols-6"
      >
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder={t("ads.titleField")}
          className="rounded border border-[var(--border)] bg-transparent px-3 py-2 text-sm lg:col-span-2"
        />
        <select
          value={form.slot}
          onChange={(e) => setForm({ ...form, slot: e.target.value })}
          className="rounded border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm"
        >
          {[
            "HEADER",
            "SIDEBAR_TOP",
            "SIDEBAR_MIDDLE",
            "FEED_INLINE",
            "NEWSLETTER_TOP",
            "NEWSLETTER_MIDDLE",
            "NEWSLETTER_BOTTOM",
          ].map((slot) => (
            <option key={slot} value={slot}>
              {slot}
            </option>
          ))}
        </select>
        <input
          value={form.targetUrl}
          onChange={(e) => setForm({ ...form, targetUrl: e.target.value })}
          placeholder={t("ads.targetUrl")}
          className="rounded border border-[var(--border)] bg-transparent px-3 py-2 text-sm lg:col-span-2"
        />
        <button
          type="submit"
          disabled={!form.title}
          className="rounded bg-[var(--foreground)] px-4 py-2 text-sm font-medium text-[var(--background)] disabled:opacity-50"
        >
          {t("ads.createNew")}
        </button>
      </form>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[var(--accent-soft)] p-2">
              <Megaphone className="h-5 w-5 text-[var(--accent)]" />
            </div>
            <div>
              <p className="text-2xl font-semibold">{stats.total}</p>
              <p className="text-sm text-[var(--muted)]">{t("ads.totalAds")}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2">
              <Eye className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold">{stats.active}</p>
              <p className="text-sm text-[var(--muted)]">{t("ads.active")}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2">
              <MousePointer className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold">{stats.impressions.toLocaleString()}</p>
              <p className="text-sm text-[var(--muted)]">{t("ads.totalImpressions")}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-2">
              <DollarSign className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold">${stats.revenue.toFixed(2)}</p>
              <p className="text-sm text-[var(--muted)]">{t("ads.totalRevenue")}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[var(--accent)]" />
        </div>
      ) : ads.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)]">
            <Megaphone className="h-6 w-6 text-[var(--accent)]" />
          </div>
          <p className="text-[var(--muted)]">{t("ads.noAds")}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <div className="grid grid-cols-12 border-b border-[var(--border)] bg-[var(--muted-soft)] px-6 py-3 text-xs font-medium tracking-wider text-[var(--muted)] uppercase">
            <div className="col-span-4">{t("ads.titleField")}</div>
            <div className="col-span-2">{t("ads.slot")}</div>
            <div className="col-span-2">{t("ads.status")}</div>
            <div className="col-span-2">{t("ads.impressions")}</div>
            <div className="col-span-1">{t("ads.revenue")}</div>
            <div className="col-span-1">{t("ads.actions")}</div>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {ads.map((ad) => (
              <div key={ad.id} className="grid grid-cols-12 items-center px-6 py-4">
                <div className="col-span-4 font-medium">{ad.title}</div>
                <div className="col-span-2">
                  <span className="rounded-full bg-[var(--muted-soft)] px-2.5 py-1 text-xs font-medium">
                    {ad.slot}
                  </span>
                </div>
                <div className="col-span-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      ad.status === "active"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {ad.status === "active"
                      ? t("ads.active")
                      : ad.status === "paused"
                        ? "暂停"
                        : "草稿"}
                  </span>
                </div>
                <div className="col-span-2">{ad.impressions.toLocaleString()}</div>
                <div className="col-span-1">${ad.revenue.toFixed(2)}</div>
                <div className="col-span-1 flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateAd(ad.id, { status: ad.status === "active" ? "paused" : "active" })
                    }
                    className="text-xs text-[var(--accent)]"
                  >
                    {ad.status === "active" ? t("ads.pause") : t("ads.activate")}
                  </button>
                  <button type="button" onClick={() => deleteAd(ad.id)} className="text-red-500">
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
