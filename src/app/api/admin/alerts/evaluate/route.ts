import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin";
import { evaluateAlertRules } from "@/lib/alerts";

export async function POST(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const body = await request.json().catch(() => ({}));
  const since = typeof body.since === "string" ? new Date(body.since) : undefined;
  const alertRuleId = typeof body.alertRuleId === "string" ? body.alertRuleId : undefined;

  const results = await evaluateAlertRules({
    ...(since && !Number.isNaN(since.getTime()) ? { since } : {}),
    ...(alertRuleId ? { alertRuleId } : {}),
  });

  return NextResponse.json({
    results,
    rulesEvaluated: results.length,
    pendingDeliveries: results.reduce((sum, item) => sum + item.pendingDeliveryCount, 0),
    totalRules: results.length,
    totalSignalMatches: results.reduce((sum, item) => sum + item.signalMatches.length, 0),
    totalReportMatches: results.reduce((sum, item) => sum + item.reportMatches.length, 0),
  });
}
