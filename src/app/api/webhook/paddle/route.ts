import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Environment, Paddle } from "@paddle/paddle-node-sdk";

interface PaddleEvent {
  event_type: string;
  eventType?: string;
  data: {
    id: string;
    customer_id?: string;
    customerId?: string;
    subscription_id?: string;
    subscriptionId?: string;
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
    customData?: {
      userId?: string;
      plan?: string;
    } | null;
    current_billing_period?: {
      starts_at: string;
      ends_at: string;
    };
    currentBillingPeriod?: {
      startsAt: string;
      endsAt: string;
    } | null;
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

function getSubscriptionId(data: PaddleEvent["data"]) {
  return data.subscriptionId || data.subscription_id || data.id;
}

function getCustomerId(data: PaddleEvent["data"]) {
  return data.customerId || data.customer_id || null;
}

function getPriceId(data: PaddleEvent["data"]) {
  return data.items?.[0]?.price?.id || null;
}

function getCustomData(data: PaddleEvent["data"]) {
  return data.customData || data.custom_data || {};
}

function getBillingPeriod(data: PaddleEvent["data"]) {
  const camel = data.currentBillingPeriod;
  if (camel) {
    return {
      startsAt: camel.startsAt,
      endsAt: camel.endsAt,
    };
  }

  const snake = data.current_billing_period;
  return snake
    ? {
        startsAt: snake.starts_at,
        endsAt: snake.ends_at,
      }
    : null;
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

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 401 });
  }

  let event: PaddleEvent;
  try {
    const paddle = new Paddle(config.paddleApiKey || process.env.PADDLE_API_KEY || "", {
      environment: (config.paddleApiKey || process.env.PADDLE_API_KEY || "").startsWith("live_")
        ? Environment.production
        : Environment.sandbox,
    });
    const eventData = await paddle.webhooks.unmarshal(body, config.paddleWebhookSecret, signature);
    event = {
      event_type: (eventData as { eventType: string }).eventType,
      eventType: (eventData as { eventType: string }).eventType,
      data: (eventData as { data: PaddleEvent["data"] }).data,
    };
  } catch (error) {
    console.error("[Paddle Webhook] Signature verification failed:", error);
    return NextResponse.json({ error: "Signature verification failed" }, { status: 401 });
  }

  const event_type = event.eventType || event.event_type;
  const { data } = event;
  console.log(`[Paddle Webhook] Event: ${event_type}`);

  try {
    switch (event_type) {
      case "subscription.created":
      case "subscription.activated": {
        const customData = getCustomData(data);
        const userId = customData.userId;
        const plan = customData.plan;
        const subscriptionId = getSubscriptionId(data);
        const customerId = getCustomerId(data);
        const priceId = getPriceId(data);
        const billingPeriod = getBillingPeriod(data);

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
              data: {
                plan: planToSet as any,
                ...(customerId ? { paymentCustomerId: customerId } : {}),
              },
            });
          }

          // 创建订阅记录
          if (subscriptionId) {
            await prisma.userSubscription.upsert({
              where: { providerSubscriptionId: subscriptionId },
              create: {
                userId,
                providerSubscriptionId: subscriptionId,
                providerPriceId: priceId || "",
                plan: planToSet as any,
                status: data.status || "active",
                currentPeriodStart: billingPeriod?.startsAt
                  ? new Date(billingPeriod.startsAt)
                  : new Date(),
                currentPeriodEnd: billingPeriod?.endsAt
                  ? new Date(billingPeriod.endsAt)
                  : new Date(),
              },
              update: {
                status: data.status || "active",
                ...(priceId ? { providerPriceId: priceId } : {}),
                plan: planToSet as any,
                currentPeriodStart: billingPeriod?.startsAt
                  ? new Date(billingPeriod.startsAt)
                  : new Date(),
                currentPeriodEnd: billingPeriod?.endsAt
                  ? new Date(billingPeriod.endsAt)
                  : new Date(),
              },
            });
          }
        }
        break;
      }

      case "subscription.updated": {
        const subscriptionId = getSubscriptionId(data);
        const customerId = getCustomerId(data);
        const priceId = getPriceId(data);

        if (subscriptionId) {
          const plan = normalizePaidPlan(await getPlanFromPriceId(priceId || ""));

          const subscription = await prisma.userSubscription.findUnique({
            where: { providerSubscriptionId: subscriptionId },
            select: { userId: true },
          });

          const user = subscription
            ? await prisma.user.findUnique({ where: { id: subscription.userId } })
            : customerId
              ? await prisma.user.findFirst({ where: { paymentCustomerId: customerId } })
              : null;

          if (user && plan) {
            await prisma.user.update({
              where: { id: user.id },
              data: {
                plan: plan as any,
                ...(customerId ? { paymentCustomerId: customerId } : {}),
              },
            });
          }

          await prisma.userSubscription.updateMany({
            where: { providerSubscriptionId: subscriptionId },
            data: {
              status: data.status || "active",
              ...(priceId ? { providerPriceId: priceId } : {}),
              plan: plan as any,
            },
          });
        }
        break;
      }

      case "subscription.canceled": {
        const subscriptionId = getSubscriptionId(data);

        if (subscriptionId) {
          // 查找用户
          const subscription = await prisma.userSubscription.findFirst({
            where: { providerSubscriptionId: subscriptionId },
            include: { user: true },
          });

          if (subscription?.user) {
            await prisma.user.update({
              where: { id: subscription.user.id },
              data: { plan: "free" },
            });
          }

          await prisma.userSubscription.updateMany({
            where: { providerSubscriptionId: subscriptionId },
            data: { status: "canceled", canceledAt: new Date() },
          });
        }
        break;
      }

      case "subscription.past_due": {
        const subscriptionId = getSubscriptionId(data);

        if (subscriptionId) {
          await prisma.userSubscription.updateMany({
            where: { providerSubscriptionId: subscriptionId },
            data: { status: "past_due" },
          });
        }
        break;
      }

      case "transaction.completed": {
        const customData = getCustomData(data);
        const userId = customData.userId;
        const plan = normalizePaidPlan(customData.plan);
        const subscriptionId = data.subscriptionId || data.subscription_id;
        const customerId = getCustomerId(data);
        const priceId = getPriceId(data);

        if (userId) {
          await prisma.user.update({
            where: { id: userId },
            data: {
              plan: plan as any,
              ...(customerId ? { paymentCustomerId: customerId } : {}),
            },
          });

          if (subscriptionId) {
            await prisma.userSubscription.upsert({
              where: { providerSubscriptionId: subscriptionId },
              create: {
                userId,
                providerSubscriptionId: subscriptionId,
                providerPriceId: priceId || "",
                plan: plan as any,
                status: "active",
                currentPeriodStart: new Date(),
              },
              update: {
                ...(priceId ? { providerPriceId: priceId } : {}),
                plan: plan as any,
                status: "active",
              },
            });
          }
        }
        break;
      }

      case "transaction.payment_failed": {
        const subscriptionId = data.subscriptionId || data.subscription_id;

        if (subscriptionId) {
          await prisma.userSubscription.updateMany({
            where: { providerSubscriptionId: subscriptionId },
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
