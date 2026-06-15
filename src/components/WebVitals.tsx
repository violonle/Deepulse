"use client";

import { useEffect } from "react";

export function WebVitals() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    import("web-vitals")
      .then(({ onLCP, onCLS, onINP }) => {
        function sendToAnalytics(metric: { name: string; value: number; id: string }) {
          if (process.env.NODE_ENV === "development") {
            console.log(`[WebVitals] ${metric.name}: ${metric.value} (${metric.id})`);
          }
        }

        onLCP(sendToAnalytics);
        onCLS(sendToAnalytics);
        onINP(sendToAnalytics);
      })
      .catch(() => {
        // web-vitals not available
      });
  }, []);

  return null;
}
