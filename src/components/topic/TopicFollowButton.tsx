"use client";

import { useState } from "react";

export function TopicFollowButton({ slug }: { slug: string }) {
  const [following, setFollowing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function toggleFollow() {
    setSaving(true);
    setMessage(null);
    const res = await fetch(`/api/topics/${slug}/follow`, {
      method: following ? "DELETE" : "POST",
    });

    if (res.ok) {
      setFollowing(!following);
    } else if (res.status === 403) {
      setMessage("Pro plan required.");
    } else {
      setMessage("Unable to update topic.");
    }
    setSaving(false);
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        disabled={saving}
        onClick={toggleFollow}
        className="border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition hover:border-[var(--accent)] disabled:opacity-50"
      >
        {saving ? "Saving..." : following ? "Following" : "Follow topic"}
      </button>
      {message && <p className="text-xs text-[var(--muted)]">{message}</p>}
    </div>
  );
}
