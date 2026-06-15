"use client";

import { useEffect } from "react";

export function EventTracker({
  eventType,
  signalId,
  category,
  searchQuery,
}: {
  eventType: string;
  signalId?: string;
  category?: string;
  searchQuery?: string;
}) {
  useEffect(() => {
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType, signalId, category, searchQuery }),
    }).catch(() => {});
  }, [category, eventType, searchQuery, signalId]);

  return null;
}
