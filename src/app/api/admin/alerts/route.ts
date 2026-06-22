import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";
import { AlertType } from "@prisma/client";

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

export async function GET(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { searchParams } = new URL(request.url);
  const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "50", 10), 1), 100);
  const enabled = searchParams.get("enabled");
  const alertType = searchParams.get("alertType");
  const includeDeliveries = searchParams.get("includeDeliveries") === "1";

  const where = {
    ...(enabled === "true" ? { enabled: true } : {}),
    ...(enabled === "false" ? { enabled: false } : {}),
    ...(alertType && alertTypes.has(alertType as AlertType)
      ? { alertType: alertType as AlertType }
      : {}),
  };

  const [alertRules, total, deliveries] = await Promise.all([
    prisma.alertRule.findMany({
      where,
      include: {
        user: { select: { email: true } },
        watchlist: true,
        _count: { select: { deliveries: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.alertRule.count({ where }),
    includeDeliveries
      ? prisma.alertDelivery.findMany({
          include: {
            user: { select: { email: true } },
            alertRule: { include: { watchlist: true } },
            signal: { select: { slug: true, article: { select: { title: true } } } },
            report: { select: { trend: { select: { name: true, slug: true } } } },
          },
          orderBy: { createdAt: "desc" },
          take: 50,
        })
      : Promise.resolve([]),
  ]);

  return NextResponse.json({
    alertRules,
    deliveries,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

export async function PATCH(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id, enabled } = await request.json();
  if (!id || typeof enabled !== "boolean") {
    return NextResponse.json({ error: "id and enabled required" }, { status: 400 });
  }

  const alertRule = await prisma.alertRule.update({
    where: { id },
    data: { enabled, updatedAt: new Date() },
  });

  return NextResponse.json({ alertRule });
}

export async function DELETE(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  await prisma.alertRule.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
