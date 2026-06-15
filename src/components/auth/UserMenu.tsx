"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

export function UserMenu() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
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

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  if (loading) {
    return null;
  }

  if (user) {
    return (
      <div className="flex items-center gap-4">
        <Link
          href="/bookmarks"
          className="hidden text-xs font-medium tracking-[0.08em] text-[var(--muted)] uppercase hover:text-[var(--foreground)] md:block"
        >
          Bookmarks
        </Link>
        <Link
          href="/watchlists"
          className="hidden text-xs font-medium tracking-[0.08em] text-[var(--muted)] uppercase hover:text-[var(--foreground)] md:block"
        >
          Watchlists
        </Link>
        <Link
          href="/settings"
          className="hidden text-xs font-medium tracking-[0.08em] text-[var(--muted)] uppercase hover:text-[var(--foreground)] md:block"
        >
          Settings
        </Link>
        <button
          onClick={handleSignOut}
          className="flex h-8 w-8 items-center justify-center border border-[var(--border)] text-xs font-medium text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
        >
          {user.email?.charAt(0).toUpperCase() || "U"}
        </button>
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
        className="bg-[var(--foreground)] px-4 py-2 text-xs font-medium tracking-[0.08em] text-[var(--background)] uppercase hover:opacity-90"
      >
        Get Started
      </Link>
    </div>
  );
}
