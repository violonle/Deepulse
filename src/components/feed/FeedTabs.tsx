"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { label: "Top", href: "/" },
  { label: "Latest", href: "/latest" },
  { label: "Trending", href: "/trending" },
];

export function FeedTabs() {
  const pathname = usePathname();

  return (
    <div className="flex border border-[var(--border)] bg-[var(--muted-soft)] p-1">
      {tabs.map((tab) => {
        const isActive = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`px-4 py-1.5 text-xs font-medium tracking-[0.08em] uppercase transition ${
              isActive
                ? "bg-[var(--card)] text-[var(--foreground)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
