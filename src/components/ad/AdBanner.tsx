"use client";

import { useEffect, useState } from "react";
import { AdSlotType } from "@/lib/ads";

interface Ad {
  id: string;
  type: string;
  title: string;
  imageUrl?: string;
  htmlContent?: string;
  targetUrl?: string;
  sponsorName?: string;
}

export function AdBanner({ slot }: { slot: AdSlotType }) {
  const [ad, setAd] = useState<Ad | null>(null);

  useEffect(() => {
    fetch(`/api/ads?slot=${slot}`)
      .then((res) => res.json())
      .then((data) => setAd(data.ad))
      .catch(() => {});
  }, [slot]);

  useEffect(() => {
    if (!ad) return;
    fetch("/api/ads/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adId: ad.id, pageUrl: window.location.pathname }),
    }).catch(() => {});
  }, [ad]);

  if (!ad) return null;

  if (ad.type === "html" && ad.htmlContent) {
    const sanitized = ad.htmlContent
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
      .replace(/on\w+\s*=\s*["'][^"']*["']/gi, "")
      .replace(/javascript\s*:/gi, "");
    return (
      <div
        className="ad-container overflow-hidden"
        dangerouslySetInnerHTML={{ __html: sanitized }}
      />
    );
  }

  if (ad.type === "sponsor") {
    return (
      <a
        href={`/api/ads/click/${ad.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="block border border-dashed border-[var(--border)] bg-[var(--muted-soft)] p-4 transition hover:border-[var(--border-strong)]"
      >
        <div className="text-[10px] tracking-[0.08em] text-[var(--link)] uppercase">Sponsored</div>
        <div className="mt-1 text-sm text-[var(--foreground)]">{ad.title}</div>
        {ad.sponsorName && (
          <div className="mt-1 text-xs text-[var(--muted)]">by {ad.sponsorName}</div>
        )}
      </a>
    );
  }

  if (ad.type === "image" && ad.imageUrl) {
    return (
      <a
        href={`/api/ads/click/${ad.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="block overflow-hidden border border-[var(--border)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ad.imageUrl} alt={ad.title} className="w-full" />
      </a>
    );
  }

  return null;
}
