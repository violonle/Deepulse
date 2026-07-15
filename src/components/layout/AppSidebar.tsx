"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bookmark,
  Clock3,
  FileText,
  Network,
  Newspaper,
  Rss,
  Search,
  Settings,
  Sparkles,
  TrendingUp,
} from "lucide-react";

const navItems = [
  { label: "Briefing", href: "/", icon: FileText },
  { label: "Following", href: "/following", icon: Newspaper },
  { label: "Latest", href: "/latest", icon: Clock3 },
  { label: "News Graph", href: "/graph", icon: Network },
  { label: "Daily Brief", href: "/daily", icon: Rss },
  { label: "Trending", href: "/trending", icon: TrendingUp },
  { label: "Watchlists", href: "/watchlists", icon: Bookmark },
  { label: "Intelligence", href: "/intelligence", icon: Sparkles },
  { label: "Search", href: "/search", icon: Search },
];

const topics = [
  { label: "AI & ML", href: "/category/ai" },
  { label: "Electric Mobility", href: "/category/ev" },
  { label: "Energy Systems", href: "/category/energy" },
  { label: "Climate Tech", href: "/category/climate_tech" },
  { label: "Robotics", href: "/category/robotics" },
  { label: "Semiconductors", href: "/category/semiconductors" },
  { label: "Space Systems", href: "/category/space" },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden min-h-screen w-[232px] shrink-0 border-r border-[var(--border)] bg-[var(--sidebar)] px-5 py-6 lg:flex lg:flex-col">
      <Link href="/" className="group block">
        <div className="editorial-headline text-3xl text-[var(--foreground)]">Deepulse</div>
        <p className="mt-2 max-w-[178px] text-xs leading-5 text-[var(--muted)]">
          Signals that shape the future.
        </p>
      </Link>

      <nav className="mt-9 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActivePath(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition ${
                active
                  ? "bg-[var(--accent-soft)] text-[var(--foreground)]"
                  : "text-[var(--muted)] hover:bg-[var(--muted-soft)] hover:text-[var(--foreground)]"
              }`}
            >
              {active && <span className="absolute top-2 left-0 h-6 w-px bg-[var(--accent)]" />}
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 border-t border-[var(--border)] pt-6">
        <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">
          <BarChart3 className="h-3.5 w-3.5" />
          Topics
        </div>
        <div className="space-y-2">
          {topics.map((topic) => (
            <Link
              key={topic.href}
              href={topic.href}
              className="block text-sm leading-5 text-[var(--muted)] transition hover:text-[var(--foreground)]"
            >
              {topic.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 border-t border-[var(--border)] pt-6">
        <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          Workspaces
        </div>
        <div className="space-y-2 text-sm text-[var(--muted)]">
          <div>My Intelligence</div>
          <div>Market Watch</div>
          <div>Supply Chain</div>
        </div>
      </div>

      <div className="mt-auto space-y-4 pt-8">
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-[var(--muted)] transition hover:bg-[var(--muted-soft)] hover:text-[var(--foreground)]"
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>
      </div>
    </aside>
  );
}
