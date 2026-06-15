"use client";

import { Bookmark } from "lucide-react";
import { useState } from "react";

export function BookmarkButton({
  signalId,
  initialBookmarked = false,
}: {
  signalId: string;
  initialBookmarked?: boolean;
}) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [saving, setSaving] = useState(false);

  async function toggleBookmark() {
    if (saving) return;
    setSaving(true);

    const method = bookmarked ? "DELETE" : "POST";
    const url = bookmarked ? `/api/bookmarks/${signalId}` : "/api/bookmarks";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: bookmarked ? undefined : JSON.stringify({ signalId }),
    });

    if (res.ok) {
      setBookmarked(!bookmarked);
    }
    setSaving(false);
  }

  return (
    <button
      type="button"
      disabled={saving}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleBookmark();
      }}
      aria-label={bookmarked ? "Remove bookmark" : "Save bookmark"}
      className={`inline-flex h-8 w-8 items-center justify-center border border-[var(--border)] transition hover:border-[var(--accent)] disabled:opacity-50 ${
        bookmarked ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-[var(--muted)]"
      }`}
    >
      <Bookmark className={bookmarked ? "h-4 w-4 fill-current" : "h-4 w-4"} />
    </button>
  );
}
