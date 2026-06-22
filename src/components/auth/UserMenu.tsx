"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, ChevronDown, LogOut, Newspaper, Settings, Watch } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

export function UserMenu() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  if (loading) {
    return null;
  }

  if (user) {
    const displayEmail = user.email || "Signed in";
    const initial = displayEmail.charAt(0).toUpperCase();

    return (
      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-haspopup="menu"
          aria-expanded={open}
          className="group flex h-10 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--background)] px-2.5 text-sm text-[var(--foreground)] transition hover:border-[var(--border-strong)]"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-[var(--foreground)] text-[11px] font-medium text-[var(--background)]">
            {initial}
          </span>
          <span className="hidden max-w-[120px] truncate text-xs text-[var(--muted)] xl:block">
            {displayEmail}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-[var(--muted)] transition ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div
            role="menu"
            className="absolute right-0 z-50 mt-2 w-64 rounded-md border border-[var(--border)] bg-[var(--background)] p-2 shadow-lg shadow-black/5"
          >
            <div className="border-b border-[var(--border)] px-3 py-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[var(--foreground)] text-xs font-medium text-[var(--background)]">
                  {initial}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-medium tracking-[0.08em] text-[var(--muted)] uppercase">
                    Account
                  </div>
                  <div className="mt-0.5 truncate text-sm text-[var(--foreground)]">
                    {displayEmail}
                  </div>
                </div>
              </div>
            </div>

            <div className="py-2">
              <MenuLink
                href="/following"
                icon={Newspaper}
                label="Following"
                onSelect={() => setOpen(false)}
              />
              <MenuLink
                href="/bookmarks"
                icon={Bookmark}
                label="Bookmarks"
                onSelect={() => setOpen(false)}
              />
              <MenuLink
                href="/watchlists"
                icon={Watch}
                label="Watchlists"
                onSelect={() => setOpen(false)}
              />
              <MenuLink
                href="/settings"
                icon={Settings}
                label="Settings"
                onSelect={() => setOpen(false)}
              />
            </div>

            <div className="border-t border-[var(--border)] pt-2">
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-[var(--muted)] transition hover:bg-[var(--muted-soft)] hover:text-[var(--foreground)]"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/sign-in"
        className="text-xs font-medium tracking-[0.08em] text-[var(--muted)] uppercase hover:text-[var(--foreground)]"
      >
        Sign In
      </Link>
      <Link
        href="/sign-up"
        className="auth-outline-cta px-4 py-2.5 text-xs font-medium tracking-[0.08em] uppercase transition"
      >
        Get Started
      </Link>
    </div>
  );
}

function MenuLink({
  href,
  icon: Icon,
  label,
  onSelect,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  onSelect: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onSelect}
      className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-[var(--muted)] transition hover:bg-[var(--muted-soft)] hover:text-[var(--foreground)]"
    >
      <Icon className="h-4 w-4" />
      {label}
    </Link>
  );
}
