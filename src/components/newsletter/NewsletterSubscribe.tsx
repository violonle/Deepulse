"use client";

import { useState } from "react";

export function NewsletterSubscribe() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;

    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="border border-[var(--border)] p-5">
      <h3 className="text-xs font-semibold tracking-[0.16em] uppercase">Daily Brief</h3>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
        Get the top signals delivered to your inbox every morning.
      </p>

      {status === "success" ? (
        <div className="mt-4 border border-[var(--accent)] bg-[var(--accent-soft)] p-3 text-sm text-[var(--foreground)]">
          Successfully subscribed! Check your inbox.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="w-full border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] transition outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full bg-[var(--foreground)] px-4 py-2.5 text-xs font-medium tracking-[0.08em] text-[var(--background)] uppercase transition hover:opacity-90 disabled:opacity-50"
          >
            {status === "loading" ? "..." : "Subscribe"}
          </button>
        </form>
      )}

      {status === "error" && (
        <p className="mt-2 text-sm text-[var(--risk)]">Something went wrong. Please try again.</p>
      )}

      <p className="mt-3 text-[10px] tracking-[0.08em] text-[var(--muted)] uppercase">
        Free daily briefing &middot; Top 10 signals &middot; No spam
      </p>
    </div>
  );
}
