import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin";
import { deliverPendingAlertDeliveries } from "@/lib/alerts";

export async function POST(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const body = await request.json().catch(() => ({}));
  const limit = typeof body.limit === "number" ? body.limit : 25;
  const results = await deliverPendingAlertDeliveries({ limit });

  return NextResponse.json({
    results,
    sent: results.filter((item) => item.status === "sent").length,
    failed: results.filter((item) => item.status === "failed").length,
    skipped: results.filter((item) => item.status === "skipped").length,
  });
}
