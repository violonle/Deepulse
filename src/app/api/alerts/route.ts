import { NextResponse } from "next/server";
import { AlertType } from "@prisma/client";
import { getUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasAccess } from "@/lib/plan-gate";

const alertTypes = new Set<AlertType>([
  "major_event",
  "momentum_change",
  "report_ready",
  "trend_spike",
  "funding",
  "partnership",
  "product_launch",
  "regulation",
  "acquisition",
]);

async function requirePremiumUser() {
  const userId = await getUserId();
  if (!userId) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { plan: true } });
  if (!hasAccess(user?.plan ?? "free", "premium")) {
    return { error: NextResponse.json({ error: "Premium required" }, { status: 403 }) };
  }

  return { userId };
}

export async function GET() {
  const auth = await requirePremiumUser();
  if (auth.error) return auth.error;

  const alertRules = await prisma.alertRule.findMany({
    where: { userId: auth.userId },
    include: { watchlist: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ alertRules });
}

export async function POST(request: Request) {
  const auth = await requirePremiumUser();
  if (auth.error) return auth.error;

  const { watchlistId, alertType, enabled } = await request.json();
  if (typeof watchlistId !== "string" || !alertTypes.has(alertType)) {
    return NextResponse.json(
      { error: "watchlistId and valid alertType required" },
      { status: 400 }
    );
  }

  const watchlist = await prisma.watchlist.findFirst({
    where: { id: watchlistId, userId: auth.userId },
    select: { id: true },
  });
  if (!watchlist) {
    return NextResponse.json({ error: "Watchlist not found" }, { status: 404 });
  }

  const alertRule = await prisma.alertRule.upsert({
    where: {
      userId_watchlistId_alertType: {
        userId: auth.userId,
        watchlistId,
        alertType,
      },
    },
    update: {
      enabled: enabled !== false,
      updatedAt: new Date(),
    },
    create: {
      userId: auth.userId,
      watchlistId,
      alertType,
      enabled: enabled !== false,
    },
  });

  return NextResponse.json({ alertRule });
}

export async function PATCH(request: Request) {
  const auth = await requirePremiumUser();
  if (auth.error) return auth.error;

  const { id, enabled } = await request.json();
  if (typeof id !== "string" || typeof enabled !== "boolean") {
    return NextResponse.json({ error: "id and enabled required" }, { status: 400 });
  }

  const alertRule = await prisma.alertRule.updateMany({
    where: { id, userId: auth.userId },
    data: { enabled, updatedAt: new Date() },
  });

  return NextResponse.json({ success: alertRule.count > 0 });
}

export async function DELETE(request: Request) {
  const auth = await requirePremiumUser();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  await prisma.alertRule.deleteMany({
    where: { id, userId: auth.userId },
  });

  return NextResponse.json({ success: true });
}
