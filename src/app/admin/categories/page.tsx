"use client";

import { useState, useEffect } from "react";

const translations = {
  en: {
    "categories.title": "Categories",
    "categories.manage": "Manage industry categories",
    "categories.name": "Name",
    "categories.signalCount": "Signal Count",
    "articles.all": "All",
    "articles.pending": "Pending",
    "articles.processed": "Processed",
    "articles.failed": "Failed",
  },
  zh: {
    "categories.title": "分类管理",
    "categories.manage": "管理行业分类",
    "categories.name": "名称",
    "categories.signalCount": "信号数量",
    "articles.all": "全部",
    "articles.pending": "待处理",
    "articles.processed": "已处理",
    "articles.failed": "失败",
  },
};

const categoryConfig = [
  { key: "ai", labelEn: "AI", labelZh: "人工智能" },
  { key: "ev", labelEn: "EV", labelZh: "新能源汽车" },
  { key: "energy", labelEn: "Energy", labelZh: "能源" },
  { key: "climate_tech", labelEn: "Climate Tech", labelZh: "气候科技" },
  { key: "robotics", labelEn: "Robotics", labelZh: "机器人" },
  { key: "semiconductors", labelEn: "Semiconductors", labelZh: "半导体" },
  { key: "space", labelEn: "Space", labelZh: "航天" },
];

type Locale = "en" | "zh";

const getLocale = (): Locale => {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem("admin-locale");
    if (saved === "en" || saved === "zh") return saved;
  } catch {}
  return "en";
};

export default function AdminCategories() {
  const [locale, setLocale] = useState<Locale>("en");
  const t = (key: string) =>
    translations[locale]?.[key as keyof typeof translations.en] ||
    translations.en[key as keyof typeof translations.en] ||
    key;

  useEffect(() => {
    setLocale(getLocale());
  }, []);

  const getLabel = (key: string) => {
    const cat = categoryConfig.find((c) => c.key === key);
    return cat ? (locale === "zh" ? cat.labelZh : cat.labelEn) : key;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("categories.title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("categories.manage")}</p>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
        <div className="grid grid-cols-12 border-b border-[var(--border)] bg-[var(--muted-soft)] px-6 py-3 text-xs font-medium tracking-wider text-[var(--muted)] uppercase">
          <div className="col-span-6">{t("categories.name")}</div>
          <div className="col-span-6">{t("categories.signalCount")}</div>
        </div>
        <div className="divide-y divide-[var(--border)]">
          {categoryConfig.map((cat) => (
            <div
              key={cat.key}
              className="grid grid-cols-12 items-center px-6 py-4 hover:bg-[var(--muted-soft)]"
            >
              <div className="col-span-6 font-medium">{getLabel(cat.key)}</div>
              <div className="col-span-6 text-[var(--muted)]">-</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
