"use client";

import { useCallback, useState, useEffect } from "react";
import { CreditCard, Crown, User } from "lucide-react";

const translations = {
  en: {
    "subscriptions.title": "Subscriptions",
    "subscriptions.manage": "Manage user subscriptions",
    "subscriptions.user": "User",
    "subscriptions.plan": "Plan",
    "subscriptions.status": "Status",
    "subscriptions.startDate": "Start Date",
    "subscriptions.endDate": "End Date",
    "subscriptions.subscriptionId": "Subscription ID",
    "subscriptions.noSubscriptions": "No subscriptions found",
  },
  zh: {
    "subscriptions.title": "订阅管理",
    "subscriptions.manage": "管理用户订阅",
    "subscriptions.user": "用户",
    "subscriptions.plan": "套餐",
    "subscriptions.status": "状态",
    "subscriptions.startDate": "开始日期",
    "subscriptions.endDate": "结束日期",
    "subscriptions.subscriptionId": "订阅 ID",
    "subscriptions.noSubscriptions": "暂无订阅",
  },
};

const planConfig = {
  free: { labelEn: "Free", labelZh: "免费", color: "bg-gray-100 text-gray-600", icon: User },
  premium: {
    labelEn: "Premium",
    labelZh: "高级版",
    color: "bg-purple-100 text-purple-600",
    icon: Crown,
  },
  pro: {
    labelEn: "Premium",
    labelZh: "高级版",
    color: "bg-purple-100 text-purple-600",
    icon: Crown,
  },
  intelligence: {
    labelEn: "Premium",
    labelZh: "高级版",
    color: "bg-purple-100 text-purple-600",
    icon: Crown,
  },
};

const subscriptionStatusLabels: Record<string, { en: string; zh: string }> = {
  free: { en: "Free", zh: "免费" },
  active: { en: "Active", zh: "有效" },
  trialing: { en: "Trialing", zh: "试用中" },
  canceled: { en: "Canceled", zh: "已取消" },
  past_due: { en: "Past due", zh: "逾期" },
  unpaid: { en: "Unpaid", zh: "未支付" },
};

type Locale = "en" | "zh";

interface SubscriptionRow {
  id: string;
  email: string;
  plan: keyof typeof planConfig;
  createdAt?: string | null;
  subscriptions?: Array<{
    status: string;
    currentPeriodStart?: string | null;
    currentPeriodEnd?: string | null;
    providerSubscriptionId?: string | null;
  }>;
}

const getLocale = (): Locale => {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem("admin-locale");
    if (saved === "en" || saved === "zh") return saved;
  } catch {}
  return "en";
};

export default function AdminSubscriptions() {
  const [locale, setLocale] = useState<Locale>("en");
  const [subscriptions, setSubscriptions] = useState<SubscriptionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [plan, setPlan] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const t = (key: string) =>
    translations[locale]?.[key as keyof typeof translations.en] ||
    translations.en[key as keyof typeof translations.en] ||
    key;

  const loadSubscriptions = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "50" });
    if (search.trim()) params.set("q", search.trim());
    if (plan) params.set("plan", plan);
    try {
      const res = await fetch(`/api/admin/subscriptions?${params}`);
      const data = await res.json();
      setSubscriptions(data.subscriptions || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } finally {
      setLoading(false);
    }
  }, [page, plan, search]);

  useEffect(() => {
    setLocale(getLocale());
    loadSubscriptions();
  }, [loadSubscriptions]);

  function applySearch(event: React.FormEvent) {
    event.preventDefault();
    setPage(1);
    loadSubscriptions();
  }

  async function updatePlan(userId: string, nextPlan: "free" | "premium") {
    const res = await fetch("/api/admin/subscriptions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, plan: nextPlan }),
    });
    if (res.ok) await loadSubscriptions();
  }

  const getPlanLabel = (plan: string) => {
    const config = planConfig[plan as keyof typeof planConfig];
    return config ? (locale === "zh" ? config.labelZh : config.labelEn) : plan;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("subscriptions.title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("subscriptions.manage")}</p>
      </div>

      <form
        onSubmit={applySearch}
        className="flex flex-wrap gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4"
      >
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={locale === "zh" ? "搜索邮箱" : "Search email"}
          className="h-10 min-w-[260px] flex-1 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
        />
        <select
          value={plan}
          onChange={(event) => {
            setPage(1);
            setPlan(event.target.value);
          }}
          className="h-10 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
        >
          <option value="">{locale === "zh" ? "全部套餐" : "All plans"}</option>
          <option value="free">{locale === "zh" ? "免费" : "Free"}</option>
          <option value="premium">{locale === "zh" ? "高级版" : "Premium"}</option>
        </select>
        <button className="h-10 rounded-md bg-[var(--foreground)] px-4 text-sm text-[var(--background)]">
          {locale === "zh" ? "搜索" : "Search"}
        </button>
      </form>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[var(--accent)]" />
        </div>
      ) : subscriptions.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)]">
            <CreditCard className="h-6 w-6 text-[var(--accent)]" />
          </div>
          <p className="text-[var(--muted)]">
            {locale === "zh" ? "暂无订阅" : "No subscriptions yet"}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <div className="grid grid-cols-12 border-b border-[var(--border)] bg-[var(--muted-soft)] px-6 py-3 text-xs font-medium tracking-wider text-[var(--muted)] uppercase">
            <div className="col-span-4">{t("subscriptions.user")}</div>
            <div className="col-span-2">{t("subscriptions.plan")}</div>
            <div className="col-span-2">{t("subscriptions.status")}</div>
            <div className="col-span-2">{t("subscriptions.startDate")}</div>
            <div className="col-span-2">{t("subscriptions.endDate")}</div>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {subscriptions.map((sub) => {
              const latest = sub.subscriptions?.[0];
              return (
                <div
                  key={sub.id}
                  className="grid grid-cols-12 items-center px-6 py-4 hover:bg-[var(--muted-soft)]"
                >
                  <div className="col-span-4 truncate">{sub.email}</div>
                  <div className="col-span-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${planConfig[sub.plan as keyof typeof planConfig]?.color || "bg-gray-100 text-gray-600"}`}
                    >
                      {getPlanLabel(sub.plan)}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                      {(() => {
                        const status = latest?.status || (sub.plan === "free" ? "free" : "active");
                        const label = subscriptionStatusLabels[status];
                        return label ? (locale === "zh" ? label.zh : label.en) : status;
                      })()}
                    </span>
                  </div>
                  <div className="col-span-2 text-sm text-[var(--muted)]">
                    {latest?.currentPeriodStart
                      ? new Date(latest.currentPeriodStart).toLocaleDateString()
                      : sub.createdAt
                        ? new Date(sub.createdAt).toLocaleDateString()
                        : "-"}
                  </div>
                  <div className="col-span-2 flex items-center gap-2 text-sm text-[var(--muted)]">
                    <span>
                      {latest?.currentPeriodEnd
                        ? new Date(latest.currentPeriodEnd).toLocaleDateString()
                        : "-"}
                    </span>
                    <button
                      type="button"
                      onClick={() => updatePlan(sub.id, sub.plan === "free" ? "premium" : "free")}
                      className="text-xs text-[var(--link)]"
                    >
                      {sub.plan === "free"
                        ? locale === "zh"
                          ? "升级高级版"
                          : "Make Premium"
                        : locale === "zh"
                          ? "设为免费"
                          : "Set Free"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-[var(--muted)]">
        <button
          onClick={() => setPage((current) => Math.max(current - 1, 1))}
          disabled={page <= 1}
          className="rounded-md border border-[var(--border)] px-3 py-2 disabled:opacity-50"
        >
          {locale === "zh" ? "上一页" : "Previous"}
        </button>
        <span>
          {locale === "zh" ? `第 ${page} / ${totalPages} 页` : `Page ${page} / ${totalPages}`}
        </span>
        <button
          onClick={() => setPage((current) => Math.min(current + 1, totalPages))}
          disabled={page >= totalPages}
          className="rounded-md border border-[var(--border)] px-3 py-2 disabled:opacity-50"
        >
          {locale === "zh" ? "下一页" : "Next"}
        </button>
      </div>
    </div>
  );
}
