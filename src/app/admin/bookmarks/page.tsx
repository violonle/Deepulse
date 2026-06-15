"use client";

import { useState, useEffect } from "react";
import { Bookmark, Trash2 } from "lucide-react";

const translations = {
  en: {
    "bookmarks.title": "Bookmarks",
    "bookmarks.manage": "Manage user bookmarks",
    "bookmarks.user": "User",
    "bookmarks.signal": "Signal",
    "bookmarks.createdAt": "Created At",
    "bookmarks.actions": "Actions",
    "bookmarks.delete": "Delete",
    "bookmarks.noBookmarks": "No bookmarks found",
  },
  zh: {
    "bookmarks.title": "收藏管理",
    "bookmarks.manage": "管理用户收藏",
    "bookmarks.user": "用户",
    "bookmarks.signal": "信号",
    "bookmarks.createdAt": "创建时间",
    "bookmarks.actions": "操作",
    "bookmarks.delete": "删除",
    "bookmarks.noBookmarks": "暂无收藏",
  },
};

type Locale = "en" | "zh";

interface AdminBookmark {
  id: string;
  createdAt: string;
  user?: { email?: string | null };
  signal?: { article?: { title?: string | null } };
}

const getLocale = (): Locale => {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem("admin-locale");
    if (saved === "en" || saved === "zh") return saved;
  } catch {}
  return "en";
};

export default function AdminBookmarks() {
  const [locale, setLocale] = useState<Locale>("en");
  const [bookmarks, setBookmarks] = useState<AdminBookmark[]>([]);
  const [loading, setLoading] = useState(true);

  const t = (key: string) =>
    translations[locale]?.[key as keyof typeof translations.en] ||
    translations.en[key as keyof typeof translations.en] ||
    key;

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        locale === "zh" ? "确定删除这条收藏吗？" : "Are you sure you want to delete this bookmark?"
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/bookmarks?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setBookmarks(bookmarks.filter((b) => b.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete bookmark:", error);
    }
  };

  useEffect(() => {
    setLocale(getLocale());
    fetch("/api/admin/bookmarks")
      .then((res) => res.json())
      .then((data) => {
        setBookmarks(data.bookmarks || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("bookmarks.title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("bookmarks.manage")}</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[var(--accent)]" />
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)]">
            <Bookmark className="h-6 w-6 text-[var(--accent)]" />
          </div>
          <p className="text-[var(--muted)]">{locale === "zh" ? "暂无收藏" : "No bookmarks yet"}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <div className="grid grid-cols-12 border-b border-[var(--border)] bg-[var(--muted-soft)] px-6 py-3 text-xs font-medium tracking-wider text-[var(--muted)] uppercase">
            <div className="col-span-3">{t("bookmarks.user")}</div>
            <div className="col-span-4">{t("bookmarks.signal")}</div>
            <div className="col-span-3">{t("bookmarks.createdAt")}</div>
            <div className="col-span-2">{t("bookmarks.actions")}</div>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {bookmarks.map((bm) => (
              <div
                key={bm.id}
                className="grid grid-cols-12 items-center px-6 py-4 hover:bg-[var(--muted-soft)]"
              >
                <div className="col-span-3 truncate">{bm.user?.email}</div>
                <div className="col-span-4 truncate">{bm.signal?.article?.title}</div>
                <div className="col-span-3 text-sm text-[var(--muted)]">
                  {bm.createdAt ? new Date(bm.createdAt).toLocaleDateString() : "-"}
                </div>
                <div className="col-span-2">
                  <button
                    onClick={() => handleDelete(bm.id)}
                    className="rounded p-1 text-red-400 hover:text-red-600"
                    title={t("bookmarks.delete")}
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
