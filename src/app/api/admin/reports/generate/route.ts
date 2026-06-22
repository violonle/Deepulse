import { NextResponse } from "next/server";
import { TrendReportPeriod } from "@prisma/client";
import { requireAdminApi } from "@/lib/admin";
import { generateTrendReport } from "@/lib/reports";

const periods = new Set<TrendReportPeriod>([
  "seven_days",
  "thirty_days",
  "ninety_days",
  "one_eighty_days",
]);

export async function POST(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { trendId, period } = await request.json();
  if (typeof trendId !== "string" || !trendId) {
    return NextResponse.json({ error: "trendId required" }, { status: 400 });
  }
  if (typeof period !== "string" || !periods.has(period as TrendReportPeriod)) {
    return NextResponse.json({ error: "valid period required" }, { status: 400 });
  }

  const report = await generateTrendReport(trendId, period as TrendReportPeriod);
  return NextResponse.json({ report });
}
