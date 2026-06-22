/**
 * Trend Report service module.
 *
 * Re-exports from the canonical implementation in trend-report.ts.
 * This module aligns with the V4 plan's expected module path (lib/reports.ts).
 */
export { generateTrendReport, generateAllActiveTrendReports } from "@/lib/trend-report";

export type { TrendReportResult } from "@/lib/trend-report";
