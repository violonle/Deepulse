import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--sidebar)]">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div>
            <Link href="/" className="editorial-headline text-2xl">
              Deepulse
            </Link>
            <p className="mt-1 text-sm text-[var(--muted)]">Discover the Signals That Matter</p>
          </div>
          <nav className="flex gap-6 text-sm text-[var(--muted)]">
            <Link href="/latest" className="hover:text-[var(--foreground)]">
              Latest
            </Link>
            <Link href="/trending" className="hover:text-[var(--foreground)]">
              Trending
            </Link>
            <Link href="/graph" className="hover:text-[var(--foreground)]">
              News Graph
            </Link>
            <Link href="/daily" className="hover:text-[var(--foreground)]">
              Daily Brief
            </Link>
            <Link href="/search" className="hover:text-[var(--foreground)]">
              Search
            </Link>
          </nav>
        </div>
        <div className="mt-6 text-center text-xs text-[var(--muted)]">
          &copy; {new Date().getFullYear()} Deepulse. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
