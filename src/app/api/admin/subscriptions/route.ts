import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "50", 10), 1), 100);
    const plan = searchParams.get("plan");
    const q = searchParams.get("q")?.trim();

    const where = {
      ...(plan ? { plan: plan as never } : {}),
      ...(q ? { email: { contains: q, mode: "insensitive" as const } } : {}),
    };

    const [subscriptions, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          plan: true,
          createdAt: true,
          paymentCustomerId: true,
          subscriptions: {
            select: {
              id: true,
              providerSubscriptionId: true,
              providerPriceId: true,
              status: true,
              currentPeriodStart: true,
              currentPeriodEnd: true,
              canceledAt: true,
              createdAt: true,
            },
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);
    return NextResponse.json({
      subscriptions,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Failed to fetch subscriptions:", error);
    return NextResponse.json({ error: "Failed to fetch subscriptions" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { userId, plan } = await request.json();
  if (typeof userId !== "string" || !["free", "premium"].includes(plan)) {
    return NextResponse.json({ error: "userId and valid plan required" }, { status: 400 });
  }

  if (plan === "free") {
    await prisma.userSubscription.updateMany({
      where: {
        userId,
        status: { in: ["active", "trialing", "past_due"] },
      },
      data: {
        status: "canceled",
        canceledAt: new Date(),
      },
    });
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      plan,
      updatedAt: new Date(),
      ...(plan === "free"
        ? {}
        : {
            subscriptions: {
              create: {
                providerSubscriptionId: `manual-${userId}-${Date.now()}`,
                providerPriceId: "manual-admin",
                plan,
                status: "active",
                currentPeriodStart: new Date(),
              },
            },
          }),
    },
    select: {
      id: true,
      email: true,
      plan: true,
      subscriptions: {
        select: {
          id: true,
          status: true,
          currentPeriodStart: true,
          currentPeriodEnd: true,
          canceledAt: true,
          createdAt: true,
          providerSubscriptionId: true,
          providerPriceId: true,
        },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  return NextResponse.json({ user });
}
