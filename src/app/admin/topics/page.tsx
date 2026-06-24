"use client";

import { useState, useEffect } from "react";
import { Edit2, TrendingUp, Trash2, Search } from "lucide-react";

const translations = {
  en: {
    "topics.title": "Topics",
    "topics.manage": "Manage topics (companies, people, technologies)",
    "topics.name": "Name",
    "topics.category": "Category",
    "topics.signalCount": "Signal Count",
    "topics.trending": "Trending",
    "topics.actions": "Actions",
    "topics.delete": "Delete",
    "topics.noTopics": "No topics found",
    searchPlaceholder: "Search topics",
  },
  zh: {
    "topics.title": "主题管理",
    "topics.manage": "管理主题（公司、人物、技术）",
    "topics.name": "名称",
    "topics.category": "分类",
    "topics.signalCount": "信号数量",
    "topics.trending": "热门",
    "topics.actions": "操作",
    "topics.delete": "删除",
    "topics.noTopics": "暂无主题",
    searchPlaceholder: "搜索主题",
  },
};

type Locale = "en" | "zh";

interface TopicRow {
  id: string;
  name: string;
  category?: string | null;
  signalCount?: number | null;
  isTrending: boolean;
}

const getLocale = (): Locale => {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem("admin-locale");
    if (saved === "en" || saved === "zh") return saved;
  } catch {}
  return "en";
};

export default function AdminTopics() {
  const [locale, setLocale] = useState<Locale>("en");
  const [topics, setTopics] = useState<TopicRow[]>([]);
  const [loading, setLoading] = useState(true);

  const t = (key: string) =>
    translations[locale]?.[key as keyof typeof translations.en] ||
    translations.en[key as keyof typeof translations.en] ||
    key;

  const handleToggleTrending = async (topicId: string, currentTrending: boolean) => {
    try {
      const res = await fetch("/api/admin/topics", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicId, isTrending: !currentTrending }),
      });
      if (res.ok) {
        setTopics(
          topics.map((t) => (t.id === topicId ? { ...t, isTrending: !currentTrending } : t))
        );
      }
    } catch (error) {
      console.error("Failed to update topic:", error);
    }
  };

  const handleEdit = async (topic: TopicRow) => {
    const name = prompt(locale === "zh" ? "主题名称" : "Topic name", topic.name);
    if (!name) return;
    const category = prompt(
      locale === "zh" ? "分类 slug（可留空）" : "Category slug (optional)",
      topic.category || ""
    );
    const res = await fetch("/api/admin/topics", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topicId: topic.id, name, category }),
    });
    if (res.ok) {
      setTopics((items) =>
        items.map((item) => (item.id === topic.id ? { ...item, name, category } : item))
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        locale === "zh" ? "确定删除这个主题吗？" : "Are you sure you want to delete this topic?"
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/topics?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setTopics(topics.filter((t) => t.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete topic:", error);
    }
  };

  useEffect(() => {
    setLocale(getLocale());
    fetch("/api/admin/topics")
      .then((res) => res.json())
      .then((data) => {
        setTopics(data.topics || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("topics.title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("topics.manage")}</p>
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
      ) : topics.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)]">
            <TrendingUp className="h-6 w-6 text-[var(--accent)]" />
          </div>
          <p className="text-[var(--muted)]">{locale === "zh" ? "暂无主题" : "No topics yet"}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <div className="grid grid-cols-12 border-b border-[var(--border)] bg-[var(--muted-soft)] px-6 py-3 text-xs font-medium tracking-wider text-[var(--muted)] uppercase">
            <div className="col-span-3">{t("topics.name")}</div>
            <div className="col-span-3">{t("topics.category")}</div>
            <div className="col-span-2">{t("topics.signalCount")}</div>
            <div className="col-span-2">{t("topics.trending")}</div>
            <div className="col-span-2">{t("topics.actions")}</div>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {topics.map((topic) => (
              <div
                key={topic.id}
                className="grid grid-cols-12 items-center px-6 py-4 hover:bg-[var(--muted-soft)]"
              >
                <div className="col-span-3 font-medium">{topic.name}</div>
                <div className="col-span-3">
                  <span className="rounded-full bg-[var(--muted-soft)] px-2.5 py-1 text-xs font-medium">
                    {topic.category || "-"}
                  </span>
                </div>
                <div className="col-span-2 text-[var(--muted)]">{topic.signalCount || 0}</div>
                <div className="col-span-2">
                  <button
                    onClick={() => handleToggleTrending(topic.id, topic.isTrending)}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      topic.isTrending
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {topic.isTrending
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
                    onClick={() => handleEdit(topic)}
                    className="rounded p-1 text-[var(--muted)] hover:text-[var(--accent)]"
                    title={locale === "zh" ? "编辑" : "Edit"}
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(topic.id)}
                    className="rounded p-1 text-red-400 hover:text-red-600"
                    title={t("topics.delete")}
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
