import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { getPrices, createPaddleCheckout } from "@/lib/paddle";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { plan, interval } = await request.json();
  if (!plan || !interval) {
    return NextResponse.json({ error: "Plan and interval required" }, { status: 400 });
  }
  if (plan !== "premium") {
    return NextResponse.json({ error: "Only Premium checkout is supported" }, { status: 400 });
  }

  // 获取价格
  const prices = await getPrices();
  const price =
    prices.find((p) => p.plan === plan && p.interval === interval) ||
    prices.find((p) => (p.plan === "intelligence" || p.plan === "pro") && p.interval === interval);

  if (!price) {
    return NextResponse.json({ error: "Invalid plan or interval" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true },
  });

  if (!user?.email) {
    return NextResponse.json({ error: "User email not found" }, { status: 400 });
  }

  try {
    const result = await createPaddleCheckout(
      price.priceId,
      userId,
      user.email,
      plan,
      `${process.env.NEXT_PUBLIC_APP_URL}/settings?upgraded=true`,
      `${process.env.NEXT_PUBLIC_APP_URL}/pricing`
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("[Paddle Checkout] Error:", error);
    return NextResponse.json({ error: "Failed to create checkout" }, { status: 500 });
  }
}

/**
 * 获取 Paddle Client Token（供前端初始化使用）
 */
export async function GET() {
  try {
    const { getPaddleClientToken } = await import("@/lib/paddle");
    const clientToken = await getPaddleClientToken();
    const prices = await getPrices();

    return NextResponse.json({
      clientToken,
      prices,
    });
  } catch (error) {
    console.error("[Paddle Config] Error:", error);
    return NextResponse.json({ error: "Failed to load config" }, { status: 500 });
  }
}
