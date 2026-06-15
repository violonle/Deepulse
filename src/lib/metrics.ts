export const METRICS = {
  feedLoad: "feed.load_time",
  signalPageLoad: "signal.page_load_time",
  searchQuery: "search.query_time",
  apiResponse: "api.response_time",
} as const;

export function startTimer() {
  const start = performance.now();
  return {
    end: () => Math.round(performance.now() - start),
  };
}

export function logMetric(name: string, valueMs: number, metadata?: Record<string, unknown>) {
  if (process.env.NODE_ENV === "development") {
    console.log(`[Metric] ${name}: ${valueMs}ms`, metadata || "");
  }
}
