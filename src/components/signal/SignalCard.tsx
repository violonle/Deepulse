"use client";

import Link from "next/link";
import { CategoryBadge } from "./CategoryBadge";
import { ScoreBadge } from "./ScoreBadge";
import { BookmarkButton } from "./BookmarkButton";

interface SignalCardProps {
  id: string;
  slug: string;
  category: string;
  summary: string;
  overallScore: number;
  article: {
    title: string;
    publishedAt: string;
    source: { name: string };
  };
  tags: string[];
}

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const hours = Math.floor((now - then) / (1000 * 60 * 60));

  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  return `${weeks}w ago`;
}

function trackSignalClick(signalId: string, category: string) {
  fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventType: "signal_click", signalId, category }),
  }).catch(() => {});
}

export function SignalCard({
  id,
  slug,
  category,
  summary,
  overallScore,
  article,
  tags,
}: SignalCardProps) {
  return (
    <article className="border-b border-[var(--border)] py-5 transition hover:bg-[var(--muted-soft)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <CategoryBadge category={category} />
            <span className="text-xs text-[var(--muted)]">{article.source.name}</span>
            <span className="text-xs text-[var(--muted)]">·</span>
            <span className="text-xs text-[var(--muted)]">{timeAgo(article.publishedAt)}</span>
          </div>

          <Link href={`/news/${slug}`} onClick={() => trackSignalClick(id, category)}>
            <h3 className="mt-2 line-clamp-2 text-lg leading-snug text-[var(--foreground)] hover:text-[var(--link)]">
              {article.title}
            </h3>
          </Link>

          <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-[var(--muted)]">{summary}</p>

          <div className="mt-2 flex flex-wrap gap-1">
            {tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--muted)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex-shrink-0 pt-1 text-right">
          <BookmarkButton signalId={id} />
          <ScoreBadge score={overallScore} />
          <div className="text-[10px] tracking-[0.08em] text-[var(--muted)] uppercase">score</div>
        </div>
      </div>
    </article>
  );
}
