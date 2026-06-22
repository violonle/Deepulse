import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";
import {
  triggerNewsletter,
  getNewsletterQueueStatus,
  schedulePremiumNewsletters,
  scheduleDailyPremiumNewsletters,
  scheduleWeeklyPremiumNewsletters,
} from "@/lib/newsletter-scheduler";

export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const [newsletters, queueStatus] = await Promise.all([
    prisma.newsletter.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    getNewsletterQueueStatus(),
  ]);

  return NextResponse.json({ newsletters, queueStatus });
}

export async function POST(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { action, type, userId, types } = await request.json();

  try {
    switch (action) {
      case "trigger": {
        if (!type) {
          return NextResponse.json({ error: "type required" }, { status: 400 });
        }
        const result = await triggerNewsletter(type, userId);
        return NextResponse.json({ success: true, jobId: result.jobId });
      }
      case "schedule-daily": {
        const result = await scheduleDailyPremiumNewsletters();
        return NextResponse.json({ success: true, ...result });
      }
      case "schedule-weekly": {
        const result = await scheduleWeeklyPremiumNewsletters();
        return NextResponse.json({ success: true, ...result });
      }
      case "schedule-custom": {
        if (!types || !Array.isArray(types)) {
          return NextResponse.json({ error: "types array required" }, { status: 400 });
        }
        const result = await schedulePremiumNewsletters(types);
        return NextResponse.json({ success: true, ...result });
      }
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id, status } = await request.json();
  if (!id || !status) {
    return NextResponse.json({ error: "id and status required" }, { status: 400 });
  }

  const newsletter = await prisma.newsletter.update({
    where: { id },
    data: { status },
  });

  return NextResponse.json({ newsletter });
}

export async function DELETE(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  await prisma.newsletter.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
