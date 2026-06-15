"use client";

import { useState, useEffect } from "react";
import { Users, Edit2, Save, X } from "lucide-react";

const translations = {
  en: {
    "users.title": "Users",
    "users.manageUsers": "Manage and monitor user accounts",
    "users.searchPlaceholder": "Search by email or name...",
    "users.search": "Search",
    "users.email": "Email",
    "users.name": "Name",
    "users.plan": "Plan",
    "users.bookmarks": "Bookmarks",
    "users.watchlists": "Watchlists",
    "users.joinedAt": "Joined",
    "users.noUsers": "No users found",
    "users.actions": "Actions",
    "users.edit": "Edit",
    "users.save": "Save",
    "users.cancel": "Cancel",
  },
  zh: {
    "users.title": "用户管理",
    "users.manageUsers": "管理用户账户",
    "users.searchPlaceholder": "按邮箱或姓名搜索...",
    "users.search": "搜索",
    "users.email": "邮箱",
    "users.name": "姓名",
    "users.plan": "套餐",
    "users.bookmarks": "收藏",
    "users.watchlists": "监控",
    "users.joinedAt": "注册时间",
    "users.noUsers": "暂无用户",
    "users.actions": "操作",
    "users.edit": "编辑",
    "users.save": "保存",
    "users.cancel": "取消",
  },
};

const planConfig = {
  free: { labelEn: "Free", labelZh: "免费", color: "bg-gray-100 text-gray-600" },
  premium: { labelEn: "Premium", labelZh: "高级版", color: "bg-purple-100 text-purple-600" },
  pro: { labelEn: "Premium", labelZh: "高级版", color: "bg-purple-100 text-purple-600" },
  intelligence: { labelEn: "Premium", labelZh: "高级版", color: "bg-purple-100 text-purple-600" },
};

type Locale = "en" | "zh";
type UserPlan = "free" | "premium" | "pro" | "intelligence";

interface AdminUserRow {
  id: string;
  email: string;
  name?: string | null;
  plan: UserPlan;
  createdAt?: string | null;
  _count?: {
    bookmarks?: number;
    watchlists?: number;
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

export default function AdminUsers() {
  const [locale, setLocale] = useState<Locale>("en");
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPlan, setEditPlan] = useState<UserPlan>("free");

  const t = (key: string) =>
    translations[locale]?.[key as keyof typeof translations.en] ||
    translations.en[key as keyof typeof translations.en] ||
    key;

  const getPlanLabel = (plan: string) => {
    const config = planConfig[plan as keyof typeof planConfig];
    return config ? (locale === "zh" ? config.labelZh : config.labelEn) : plan;
  };

  useEffect(() => {
    setLocale(getLocale());
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    setLoading(true);
    fetch("/api/admin/users")
      .then((res) => res.json())
      .then((data) => {
        setUsers(data.users || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const handleEdit = (user: AdminUserRow) => {
    setEditingId(user.id);
    setEditPlan(user.plan);
  };

  const handleSave = async (userId: string) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, plan: editPlan }),
      });
      if (res.ok) {
        setUsers(users.map((u) => (u.id === userId ? { ...u, plan: editPlan } : u)));
        setEditingId(null);
      }
    } catch (error) {
      console.error("Failed to update user:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("users.title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("users.manageUsers")}</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[var(--accent)]" />
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)]">
            <Users className="h-6 w-6 text-[var(--accent)]" />
          </div>
          <p className="text-[var(--muted)]">{t("users.noUsers")}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <div className="grid grid-cols-12 border-b border-[var(--border)] bg-[var(--muted-soft)] px-6 py-3 text-xs font-medium tracking-wider text-[var(--muted)] uppercase">
            <div className="col-span-3">{t("users.email")}</div>
            <div className="col-span-2">{t("users.name")}</div>
            <div className="col-span-2">{t("users.plan")}</div>
            <div className="col-span-2">{t("users.bookmarks")}</div>
            <div className="col-span-2">{t("users.joinedAt")}</div>
            <div className="col-span-1">{t("users.actions")}</div>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {users.map((user) => (
              <div
                key={user.id}
                className="grid grid-cols-12 items-center px-6 py-4 hover:bg-[var(--muted-soft)]"
              >
                <div className="col-span-3 truncate">{user.email}</div>
                <div className="col-span-2 truncate">{user.name || "-"}</div>
                <div className="col-span-2">
                  {editingId === user.id ? (
                    <select
                      value={editPlan}
                      onChange={(e) => setEditPlan(e.target.value as UserPlan)}
                      className="rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-sm"
                    >
                      <option value="free">{locale === "zh" ? "免费" : "Free"}</option>
                      <option value="premium">{locale === "zh" ? "高级版" : "Premium"}</option>
                    </select>
                  ) : (
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${planConfig[user.plan as keyof typeof planConfig]?.color || "bg-gray-100 text-gray-600"}`}
                    >
                      {getPlanLabel(user.plan)}
                    </span>
                  )}
                </div>
                <div className="col-span-2 text-[var(--muted)]">{user._count?.bookmarks || 0}</div>
                <div className="col-span-2 text-sm text-[var(--muted)]">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "-"}
                </div>
                <div className="col-span-1">
                  {editingId === user.id ? (
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleSave(user.id)}
                        className="rounded p-1 text-green-600 hover:bg-green-50"
                      >
                        <Save className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="rounded p-1 text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleEdit(user)}
                      className="rounded p-1 text-[var(--muted)] hover:text-[var(--accent)]"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
