"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Rss,
  Tag,
  Zap,
  TrendingUp,
  Users,
  CreditCard,
  Bookmark,
  Bell,
  Mail,
  Megaphone,
  ScrollText,
  Globe,
  ChevronDown,
  Bot,
} from "lucide-react";
import { useState, useEffect } from "react";

type Locale = "en" | "zh";

const translations = {
  en: {
    "sidebar.dashboard": "Dashboard",
    "sidebar.content": "Content",
    "sidebar.articles": "Articles",
    "sidebar.sources": "Sources",
    "sidebar.categories": "Categories",
    "sidebar.analysis": "Analysis",
    "sidebar.signals": "Signals",
    "sidebar.topics": "Topics",
    "sidebar.trends": "Trends",
    "sidebar.analyst": "Analyst Queries",
    "sidebar.users": "Users",
    "sidebar.subscriptions": "Subscriptions",
    "sidebar.bookmarks": "Bookmarks",
    "sidebar.watchlists": "Watchlists",
    "sidebar.operations": "Operations",
    "sidebar.newsletters": "Newsletters",
    "sidebar.subscribers": "Subscribers",
    "sidebar.ads": "Ads",
    "sidebar.system": "System",
    "sidebar.logs": "Logs",
    "sidebar.systemOperational": "System operational",
    "sidebar.admin": "Admin",
    "sidebar.aiProviders": "AI Providers",
    "sidebar.payment": "Payment",
  },
  zh: {
    "sidebar.dashboard": "仪表盘",
    "sidebar.content": "内容",
    "sidebar.articles": "文章",
    "sidebar.sources": "数据源",
    "sidebar.categories": "分类",
    "sidebar.analysis": "分析",
    "sidebar.signals": "信号",
    "sidebar.topics": "主题",
    "sidebar.trends": "趋势",
    "sidebar.analyst": "分析师查询",
    "sidebar.users": "用户",
    "sidebar.subscriptions": "订阅",
    "sidebar.bookmarks": "收藏",
    "sidebar.watchlists": "监控",
    "sidebar.operations": "运营",
    "sidebar.newsletters": "通讯",
    "sidebar.subscribers": "订阅者",
    "sidebar.ads": "广告",
    "sidebar.system": "系统",
    "sidebar.logs": "日志",
    "sidebar.systemOperational": "系统运行正常",
    "sidebar.admin": "管理",
    "sidebar.aiProviders": "AI供应商",
    "sidebar.payment": "支付配置",
  },
};

type MenuItem = {
  labelKey: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};

type MenuGroup = {
  labelKey: string;
  items: MenuItem[];
};

const menuGroups: MenuGroup[] = [
  {
    labelKey: "sidebar.dashboard",
    items: [{ labelKey: "sidebar.dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    labelKey: "sidebar.content",
    items: [
      { labelKey: "sidebar.articles", href: "/admin/articles", icon: FileText },
      { labelKey: "sidebar.sources", href: "/admin/sources", icon: Rss },
      { labelKey: "sidebar.categories", href: "/admin/categories", icon: Tag },
    ],
  },
  {
    labelKey: "sidebar.analysis",
    items: [
      { labelKey: "sidebar.signals", href: "/admin/signals", icon: Zap },
      { labelKey: "sidebar.topics", href: "/admin/topics", icon: TrendingUp },
      { labelKey: "sidebar.trends", href: "/admin/trends", icon: TrendingUp },
      { labelKey: "sidebar.analyst", href: "/admin/analyst", icon: Bot },
    ],
  },
  {
    labelKey: "sidebar.users",
    items: [
      { labelKey: "sidebar.users", href: "/admin/users", icon: Users },
      { labelKey: "sidebar.subscriptions", href: "/admin/subscriptions", icon: CreditCard },
      { labelKey: "sidebar.bookmarks", href: "/admin/bookmarks", icon: Bookmark },
      { labelKey: "sidebar.watchlists", href: "/admin/watchlists", icon: Bell },
    ],
  },
  {
    labelKey: "sidebar.operations",
    items: [
      { labelKey: "sidebar.newsletters", href: "/admin/newsletters", icon: Mail },
      { labelKey: "sidebar.subscribers", href: "/admin/subscribers", icon: Users },
      { labelKey: "sidebar.ads", href: "/admin/ads", icon: Megaphone },
    ],
  },
  {
    labelKey: "sidebar.system",
    items: [
      { labelKey: "sidebar.logs", href: "/admin/logs", icon: ScrollText },
      { labelKey: "sidebar.aiProviders", href: "/admin/providers", icon: Bot },
      { labelKey: "sidebar.payment", href: "/admin/payment", icon: CreditCard },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [locale, setLocale] = useState<Locale>("en");
  const [expandedGroups, setExpandedGroups] = useState<string[]>(["sidebar.dashboard"]);
  const [mounted, setMounted] = useState(false);

  // 防止 hydration mismatch - 等待客户端挂载
  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem("admin-locale");
      if (saved === "en" || saved === "zh") setLocale(saved);
    } catch {}
  }, []);

  const t = (key: string): string => {
    if (!mounted) {
      // 服务端或初始渲染时使用英文
      return translations.en[key as keyof typeof translations.en] || key;
    }
    return (
      translations[locale]?.[key as keyof typeof translations.en] ||
      translations.en[key as keyof typeof translations.en] ||
      key
    );
  };

  const toggleLocale = () => {
    const newLocale = locale === "en" ? "zh" : "en";
    try {
      localStorage.setItem("admin-locale", newLocale);
    } catch {}
    setLocale(newLocale);
  };

  const toggleGroup = (groupLabel: string) => {
    setExpandedGroups((prev) =>
      prev.includes(groupLabel) ? prev.filter((g) => g !== groupLabel) : [...prev, groupLabel]
    );
  };

  const isActive = (href: string): boolean => {
    if (!mounted) return false;
    return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
  };

  // 在挂载前不渲染任何动态内容
  if (!mounted) {
    return (
      <aside className="fixed top-0 left-0 z-40 h-screen w-64 overflow-y-auto border-r border-[var(--border)] bg-[var(--sidebar)]">
        <div className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-[var(--border)] bg-[var(--sidebar)] px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-white">
            <Zap className="h-4 w-4" />
          </div>
          <span className="font-semibold tracking-tight">TechPulse</span>
        </div>
      </aside>
    );
  }

  return (
    <aside className="fixed top-0 left-0 z-40 h-screen w-64 overflow-y-auto border-r border-[var(--border)] bg-[var(--sidebar)]">
      {/* Logo */}
      <div className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-[var(--border)] bg-[var(--sidebar)] px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-white">
          <Zap className="h-4 w-4" />
        </div>
        <span className="font-semibold tracking-tight">TechPulse</span>
        <span className="ml-auto rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent)]">
          {t("sidebar.admin")}
        </span>
      </div>

      {/* Navigation */}
      <nav className="space-y-1 p-3">
        {menuGroups.map((group) => {
          const isExpanded = expandedGroups.includes(group.labelKey);
          const hasActiveItem = group.items.some((item) => isActive(item.href));
          const Icon = group.items[0].icon;

          return (
            <div key={group.labelKey}>
              {group.items.length === 1 ? (
                <Link
                  href={group.items[0].href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive(group.items[0].href)
                      ? "bg-[var(--accent)] text-white shadow-sm"
                      : "text-[var(--muted)] hover:bg-[var(--muted-soft)] hover:text-[var(--foreground)]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{t(group.labelKey)}</span>
                </Link>
              ) : (
                <div>
                  <button
                    onClick={() => toggleGroup(group.labelKey)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                      hasActiveItem
                        ? "bg-[var(--muted-soft)] text-[var(--foreground)]"
                        : "text-[var(--muted)] hover:bg-[var(--muted-soft)]"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {t(group.labelKey)}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                    />
                  </button>
                  {isExpanded && (
                    <div className="mt-1 ml-4 space-y-1">
                      {group.items.map((item) => {
                        const ItemIcon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all ${
                              isActive(item.href)
                                ? "bg-[var(--accent)] text-white shadow-sm"
                                : "text-[var(--muted)] hover:bg-[var(--muted-soft)] hover:text-[var(--foreground)]"
                            }`}
                          >
                            <ItemIcon className="h-3.5 w-3.5" />
                            <span>{t(item.labelKey)}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="absolute right-0 bottom-0 left-0 space-y-3 border-t border-[var(--border)] bg-[var(--sidebar)] p-4">
        <button
          onClick={toggleLocale}
          className="flex w-full items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm transition-colors hover:bg-[var(--muted-soft)]"
        >
          <span className="flex items-center gap-2 text-[var(--muted)]">
            <Globe className="h-4 w-4" />
            <span>Language / 语言</span>
          </span>
          <span className="font-medium">{locale === "en" ? "EN" : "中"}</span>
        </button>
        <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
          <div className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
          <span>{t("sidebar.systemOperational")}</span>
        </div>
      </div>
    </aside>
  );
}
