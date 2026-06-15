"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

interface SettingsResponse {
  user?: {
    email: string;
  };
  newsletter?: {
    status: string;
    subscribedAt?: string | null;
    unsubscribedAt?: string | null;
  };
}

export default function NewsletterSettingsPage() {
  const [settings, setSettings] = useState<SettingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function loadSettings() {
    setLoading(true);
    const res = await fetch("/api/settings");
    if (res.ok) {
      setSettings(await res.json());
    }
    setLoading(false);
  }

  useEffect(() => {
    loadSettings();
  }, []);

  async function updateNewsletter(status: "active" | "unsubscribed") {
    setSaving(true);
    setMessage(null);
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newsletterStatus: status }),
    });

    if (res.ok) {
      await loadSettings();
      setMessage(status === "active" ? "Newsletter enabled." : "Newsletter paused.");
    } else {
      setMessage("Unable to update newsletter settings.");
    }
    setSaving(false);
  }

  const status = settings?.newsletter?.status ?? "unsubscribed";
  const isActive = status === "active";

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)]">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
        <Link href="/settings" className="text-sm text-[var(--link)]">
          Back to settings
        </Link>

        <section className="mt-6 border-y border-[var(--border)] py-9">
          <div className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
            Newsletter
          </div>
          <h1 className="editorial-headline mt-3 text-4xl leading-tight md:text-5xl">
            Briefing delivery
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)]">
            Manage whether Deepulse can send your email briefing. Per-category newsletter
            preferences need a dedicated preference model before they can be safely stored.
          </p>
        </section>

        <section className="mt-8 border border-[var(--border)] bg-[var(--card)] p-6">
          {loading ? (
            <p className="text-sm text-[var(--muted)]">Loading...</p>
          ) : (
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
                  {settings?.user?.email}
                </div>
                <div className="mt-2 text-xl font-medium">{isActive ? "Subscribed" : "Paused"}</div>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {isActive
                    ? "You are currently eligible to receive newsletter briefings."
                    : "Newsletter delivery is currently paused for this email."}
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => updateNewsletter(isActive ? "unsubscribed" : "active")}
                className="bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-[var(--background)] transition hover:opacity-90 disabled:opacity-50"
              >
                {saving ? "Saving..." : isActive ? "Pause newsletter" : "Enable newsletter"}
              </button>
            </div>
          )}
          {message && <p className="mt-4 text-sm text-[var(--muted)]">{message}</p>}
        </section>
      </main>
      <Footer />
    </div>
  );
}
