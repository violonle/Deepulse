"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Zap, FileText, Users, AlertTriangle, TrendingUp, Clock } from "lucide-react";

// 内联翻译
const translations = {
  en: {
    "dashboard.title": "Dashboard",
    "dashboard.overview": "Overview of your TechPulse platform",
    "dashboard.totalSignals": "Total Signals",
    "dashboard.articles": "Articles",
    "dashboard.users": "Users",
    "dashboard.errors": "Errors",
    "dashboard.allClear": "All clear",
    "dashboard.needsAttention": "Needs attention",
    "dashboard.free": "Free",
    "dashboard.basic": "Basic",
    "dashboard.premium": "Premium",
    "dashboard.recentSignals": "Recent Signals",
    "dashboard.viewAll": "View all →",
  },
  zh: {
    "dashboard.title": "仪表盘",
    "dashboard.overview": "TechPulse 平台概览",
    "dashboard.totalSignals": "总信号数",
    "dashboard.articles": "文章",
    "dashboard.users": "用户",
    "dashboard.errors": "错误",
    "dashboard.allClear": "一切正常",
    "dashboard.needsAttention": "需要关注",
    "dashboard.free": "免费",
    "dashboard.basic": "基础",
    "dashboard.premium": "高级",
    "dashboard.recentSignals": "最近信号",
    "dashboard.viewAll": "查看全部 →",
    "dashboard.noSignals": "暂无信号",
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

interface DashboardData {
  signalCount: number;
  articleCount: number;
  userCount: number;
  errorCount: number;
  plans: { free: number; premium: number };
  recentSignals: Array<{
    slug: string;
    category: string;
    overallScore: number;
    createdAt: Date;
    article: { title: string; source: { name: string } } | null;
  }>;
}

const EMPTY_DASHBOARD_DATA: DashboardData = {
  signalCount: 0,
  articleCount: 0,
  userCount: 0,
  errorCount: 0,
  plans: { free: 0, premium: 0 },
  recentSignals: [],
};

export default function AdminDashboard() {
  const router = useRouter();
  const [locale, setLocale] = useState<Locale>("en");
  const [data, setData] = useState<DashboardData | null>(null);
  const [authError, setAuthError] = useState(false);

  const t = (key: string) =>
    translations[locale]?.[key as keyof typeof translations.en] ||
    translations.en[key as keyof typeof translations.en] ||
    key;

  useEffect(() => {
    setLocale(getLocale());
    fetch("/api/admin/stats")
      .then((res) => {
        if (res.status === 401 || res.status === 403) {
          setAuthError(true);
          router.replace("/admin-login?redirect=/admin");
          return null;
        }
        return res.json();
      })
      .then((json) => {
        if (json && json.plans) {
          setData({
            ...EMPTY_DASHBOARD_DATA,
            ...json,
            plans: { ...EMPTY_DASHBOARD_DATA.plans, ...json.plans },
          });
        } else {
          setData(EMPTY_DASHBOARD_DATA);
        }
      })
      .catch(() => {
        setData(EMPTY_DASHBOARD_DATA);
      });
  }, [router]);

  if (!data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        {authError ? (
          <>
            <AlertTriangle className="h-10 w-10 text-red-500" />
            <p className="text-lg font-medium text-red-600">
              {locale === "zh" ? "需要管理员权限" : "Admin access required"}
            </p>
            <p className="text-sm text-[var(--muted)]">
              {locale === "zh" ? "请使用管理员账号" : "Please"}{" "}
              <a href="/admin-login" className="text-[var(--accent)] hover:underline">
                {locale === "zh" ? "登录" : "log in"}
              </a>{" "}
              {locale === "zh" ? "后查看此页面。" : "with an admin account to view this page."}
            </p>
          </>
        ) : (
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[var(--accent)]" />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("dashboard.title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("dashboard.overview")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("dashboard.totalSignals")} value={data.signalCount} icon={Zap} />
        <StatCard label={t("dashboard.articles")} value={data.articleCount} icon={FileText} />
        <StatCard label={t("dashboard.users")} value={data.userCount} icon={Users} />
        <StatCard
          label={t("dashboard.errors")}
          value={data.errorCount}
          icon={AlertTriangle}
          color={data.errorCount > 0 ? "text-red-500" : "text-green-500"}
          subtitle={data.errorCount > 0 ? t("dashboard.needsAttention") : t("dashboard.allClear")}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--muted)]">{t("dashboard.free")}</span>
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
              {t("dashboard.basic")}
            </span>
          </div>
          <p className="mt-3 text-3xl font-semibold">{data.plans.free || 0}</p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--muted)]">
              {t("dashboard.premium")}
            </span>
            <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-600">
              {t("dashboard.premium")}
            </span>
          </div>
          <p className="mt-3 text-3xl font-semibold text-purple-600">{data.plans.premium || 0}</p>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
        <div className="border-b border-[var(--border)] px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{t("dashboard.recentSignals")}</h2>
            <a
              href="/admin/signals"
              className="text-sm font-medium text-[var(--accent)] hover:underline"
            >
              {t("dashboard.viewAll")}
            </a>
          </div>
        </div>
        {!data.recentSignals || data.recentSignals.length === 0 ? (
          <div className="flex items-center justify-center px-6 py-12 text-[var(--muted)]">
            {t("dashboard.noSignals")}
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {data.recentSignals.map((s) => (
              <a
                key={s.slug}
                href={`/news/${s.slug}`}
                className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-[var(--muted-soft)]"
              >
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)]">
                  <TrendingUp className="h-5 w-5 text-[var(--accent)]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{s.article?.title?.substring(0, 70)}</p>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">{s.article?.source?.name}</p>
                </div>
                <span className="rounded-full bg-[var(--muted-soft)] px-2.5 py-1 text-xs font-medium">
                  {s.category}
                </span>
                <div className="flex flex-col items-end gap-1">
                  <span className="font-mono text-sm font-semibold">
                    {Math.round(s.overallScore)}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-[var(--muted)]">
                    <Clock className="h-3 w-3" />
                    {new Date(s.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  subtitle,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color?: string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="rounded-lg bg-[var(--accent-soft)] p-2">
          <Icon className="h-5 w-5 text-[var(--accent)]" />
        </div>
      </div>
      <p className={`mt-4 text-3xl font-semibold tracking-tight ${color || ""}`}>
        {value.toLocaleString()}
      </p>
      <p className="mt-1 text-sm text-[var(--muted)]">{label}</p>
      {subtitle && <p className={`mt-1 text-xs ${color || "text-[var(--muted)]"}`}>{subtitle}</p>}
    </div>
  );
}
