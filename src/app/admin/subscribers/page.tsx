"use client";

import { useState, useEffect } from "react";
import { Mail, CheckCircle, Trash2, XCircle } from "lucide-react";

const translations = {
  en: {
    "subscribers.title": "Newsletter Subscribers",
    "subscribers.manage": "Manage newsletter subscribers",
    "subscribers.email": "Email",
    "subscribers.status": "Status",
    "subscribers.subscribedAt": "Subscribed At",
    "subscribers.actions": "Actions",
    searchPlaceholder: "Search by email...",
  },
  zh: {
    "subscribers.title": "通讯订阅者",
    "subscribers.manage": "管理通讯订阅者",
    "subscribers.email": "邮箱",
    "subscribers.status": "状态",
    "subscribers.subscribedAt": "订阅时间",
    "subscribers.actions": "操作",
    searchPlaceholder: "按邮箱搜索...",
  },
};

type Locale = "en" | "zh";

const subscriberStatusLabels: Record<string, { en: string; zh: string }> = {
  active: { en: "Active", zh: "已订阅" },
  unsubscribed: { en: "Unsubscribed", zh: "已退订" },
  bounced: { en: "Bounced", zh: "退信" },
};

interface NewsletterSubscriberRow {
  id: string;
  email: string;
  status: string;
  subscribedAt?: string | null;
}

const getLocale = (): Locale => {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem("admin-locale");
    if (saved === "en" || saved === "zh") return saved;
  } catch {}
  return "en";
};

export default function AdminSubscribers() {
  const [locale, setLocale] = useState<Locale>("en");
  const [subscribers, setSubscribers] = useState<NewsletterSubscriberRow[]>([]);
  const [loading, setLoading] = useState(true);

  const t = (key: string) =>
    translations[locale]?.[key as keyof typeof translations.en] ||
    translations.en[key as keyof typeof translations.en] ||
    key;

  useEffect(() => {
    setLocale(getLocale());
    fetch("/api/admin/subscribers")
      .then((res) => res.json())
      .then((data) => {
        setSubscribers(data.subscribers || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function updateSubscriber(id: string, status: string) {
    const res = await fetch("/api/admin/subscribers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setSubscribers((items) => items.map((item) => (item.id === id ? { ...item, status } : item)));
    }
  }

  async function deleteSubscriber(id: string) {
    if (!confirm(locale === "zh" ? "确定删除这个订阅者吗？" : "Delete this subscriber?")) return;
    const res = await fetch(`/api/admin/subscribers?id=${id}`, { method: "DELETE" });
    if (res.ok) setSubscribers((items) => items.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("subscribers.title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("subscribers.manage")}</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[var(--accent)]" />
        </div>
      ) : subscribers.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)]">
            <Mail className="h-6 w-6 text-[var(--accent)]" />
          </div>
          <p className="text-[var(--muted)]">
            {locale === "zh" ? "暂无订阅者" : "No subscribers yet"}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <div className="grid grid-cols-12 border-b border-[var(--border)] bg-[var(--muted-soft)] px-6 py-3 text-xs font-medium tracking-wider text-[var(--muted)] uppercase">
            <div className="col-span-6">{t("subscribers.email")}</div>
            <div className="col-span-3">{t("subscribers.status")}</div>
            <div className="col-span-2">{t("subscribers.subscribedAt")}</div>
            <div className="col-span-1">{t("subscribers.actions")}</div>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {subscribers.map((sub) => (
              <div
                key={sub.id}
                className="grid grid-cols-12 items-center px-6 py-4 hover:bg-[var(--muted-soft)]"
              >
                <div className="col-span-6 truncate">{sub.email}</div>
                <div className="col-span-3">
                  <button
                    type="button"
                    onClick={() =>
                      updateSubscriber(sub.id, sub.status === "active" ? "unsubscribed" : "active")
                    }
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                      sub.status === "active"
                        ? "bg-green-100 text-green-600"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {sub.status === "active" ? (
                      <CheckCircle className="h-3 w-3" />
                    ) : (
                      <XCircle className="h-3 w-3" />
                    )}
                    {subscriberStatusLabels[sub.status]
                      ? locale === "zh"
                        ? subscriberStatusLabels[sub.status].zh
                        : subscriberStatusLabels[sub.status].en
                      : sub.status}
                  </button>
                </div>
                <div className="col-span-2 text-sm text-[var(--muted)]">
                  {sub.subscribedAt ? new Date(sub.subscribedAt).toLocaleDateString() : "-"}
                </div>
                <button
                  type="button"
                  onClick={() => deleteSubscriber(sub.id)}
                  className="col-span-1 text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
