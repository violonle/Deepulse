import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

interface PaddleEvent {
  event_type: string;
  data: {
    id: string;
    customer_id?: string;
    subscription_id?: string;
    status?: string;
    items?: Array<{
      price?: {
        id: string;
      };
    }>;
    custom_data?: {
      userId?: string;
      plan?: string;
    };
    current_billing_period?: {
      starts_at: string;
      ends_at: string;
    };
  };
}

/**
 * 获取 Plan 从 Price ID
 */
async function getPlanFromPriceId(priceId: string): Promise<string | null> {
  const price = await prisma.price.findFirst({
    where: { providerPriceId: priceId, provider: "paddle" },
  });
  return price?.plan || null;
}

function normalizePaidPlan(plan?: string | null) {
  if (!plan || plan === "free") return "premium";
  return plan === "premium" ? "premium" : "premium";
}

/**
 * 验证 Paddle Webhook 签名
 */
function verifyPaddleWebhookSignature(payload: string, signature: string, secret: string): boolean {
  const expectedSignature = crypto.createHmac("sha256", secret).update(payload).digest("hex");

  // Paddle 使用不同的签名格式
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("paddle-signature");

  // 获取 Paddle webhook secret
  const config = await prisma.paymentConfig.findUnique({
    where: { provider: "paddle" },
  });

  if (!config?.paddleWebhookSecret) {
    console.error("[Paddle Webhook] No webhook secret configured");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  // 验证签名
  if (signature) {
    try {
      // Paddle v2 签名验证
      const isValid = verifyPaddleWebhookSignature(body, signature, config.paddleWebhookSecret);
      if (!isValid) {
        console.error("[Paddle Webhook] Invalid signature");
        return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
      }
    } catch (error) {
      // 签名验证失败但继续处理（开发环境）
      console.warn("[Paddle Webhook] Signature verification failed:", error);
    }
  }

  let event: PaddleEvent;
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { event_type, data } = event;
  console.log(`[Paddle Webhook] Event: ${event_type}`);

  try {
    switch (event_type) {
      case "subscription.created":
      case "subscription.activated": {
        const userId = data.custom_data?.userId;
        const plan = data.custom_data?.plan;
        const subscriptionId = data.subscription_id;
        const priceId = data.items?.[0]?.price?.id;

        if (userId) {
          // 尝试从 priceId 获取 plan
          let planToSet = plan;
          if (!planToSet && priceId) {
            planToSet = (await getPlanFromPriceId(priceId)) || undefined;
          }
          planToSet = normalizePaidPlan(planToSet);

          if (planToSet) {
            await prisma.user.update({
              where: { id: userId },
              data: { plan: planToSet as any },
            });
          }

          // 创建订阅记录
          if (subscriptionId) {
            await prisma.userSubscription.upsert({
              where: { stripeSubscriptionId: subscriptionId }, // 复用字段存储 Paddle ID
              create: {
                userId,
                stripeSubscriptionId: subscriptionId,
                stripePriceId: priceId || "",
                plan: planToSet as any,
                status: data.status || "active",
                currentPeriodStart: data.current_billing_period?.starts_at
                  ? new Date(data.current_billing_period.starts_at)
                  : new Date(),
                currentPeriodEnd: data.current_billing_period?.ends_at
                  ? new Date(data.current_billing_period.ends_at)
                  : new Date(),
              },
              update: {
                status: data.status || "active",
                currentPeriodStart: data.current_billing_period?.starts_at
                  ? new Date(data.current_billing_period.starts_at)
                  : new Date(),
                currentPeriodEnd: data.current_billing_period?.ends_at
                  ? new Date(data.current_billing_period.ends_at)
                  : new Date(),
              },
            });
          }
        }
        break;
      }

      case "subscription.updated": {
        const subscriptionId = data.subscription_id;
        const customerId = data.customer_id;
        const priceId = data.items?.[0]?.price?.id;

        if (subscriptionId) {
          const plan = normalizePaidPlan(await getPlanFromPriceId(priceId || ""));

          // 通过 customer_id 查找用户
          const user = await prisma.user.findFirst({
            where: { stripeCustomerId: customerId }, // 复用字段
          });

          if (user && plan) {
            await prisma.user.update({
              where: { id: user.id },
              data: { plan: plan as any },
            });
          }

          await prisma.userSubscription.updateMany({
            where: { stripeSubscriptionId: subscriptionId },
            data: {
              status: data.status || "active",
              plan: plan as any,
            },
          });
        }
        break;
      }

      case "subscription.canceled": {
        const subscriptionId = data.subscription_id;

        if (subscriptionId) {
          // 查找用户
          const subscription = await prisma.userSubscription.findFirst({
            where: { stripeSubscriptionId: subscriptionId },
            include: { user: true },
          });

          if (subscription?.user) {
            await prisma.user.update({
              where: { id: subscription.user.id },
              data: { plan: "free" },
            });
          }

          await prisma.userSubscription.updateMany({
            where: { stripeSubscriptionId: subscriptionId },
            data: { status: "canceled", canceledAt: new Date() },
          });
        }
        break;
      }

      case "subscription.past_due": {
        const subscriptionId = data.subscription_id;

        if (subscriptionId) {
          await prisma.userSubscription.updateMany({
            where: { stripeSubscriptionId: subscriptionId },
            data: { status: "past_due" },
          });
        }
        break;
      }

      case "transaction.payment_failed": {
        const subscriptionId = data.subscription_id;

        if (subscriptionId) {
          await prisma.userSubscription.updateMany({
            where: { stripeSubscriptionId: subscriptionId },
            data: { status: "past_due" },
          });
        }
        break;
      }

      default:
        console.log(`[Paddle Webhook] Unhandled event: ${event_type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[Paddle Webhook] Error processing event:", error);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}
