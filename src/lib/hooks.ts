"use client";

import { useCallback } from "react";

export function useTrackEvent() {
  const track = useCallback(async (eventType: string, data: Record<string, unknown> = {}) => {
    try {
      await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventType, ...data }),
      });
    } catch {
      // Silent fail for analytics
    }
  }, []);

  return { track };
}
