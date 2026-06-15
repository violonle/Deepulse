"use client";

import Link from "next/link";
import { UserMenu } from "@/components/auth/UserMenu";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/85 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="editorial-headline text-2xl tracking-tight">
          Deepulse
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link href="/latest" className="text-[var(--muted)] hover:text-[var(--foreground)]">
            Latest
          </Link>
          <Link href="/trending" className="text-[var(--muted)] hover:text-[var(--foreground)]">
            Trending
          </Link>
          <Link href="/category/ai" className="text-[var(--muted)] hover:text-[var(--foreground)]">
            AI
          </Link>
          <Link href="/search" className="text-[var(--muted)] hover:text-[var(--foreground)]">
            Search
          </Link>
          <Link href="/pricing" className="text-[var(--muted)] hover:text-[var(--foreground)]">
            Pricing
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
