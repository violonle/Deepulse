import { prisma } from "@/lib/prisma";

/**
 * 获取 Paddle Client Token（前端使用）
 */
export async function getPaddleClientToken(): Promise<string> {
  const config = await prisma.paymentConfig.findUnique({
    where: { provider: "paddle" },
  });

  if (!config?.paddleClientToken) {
    return process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || "";
  }

  return config.paddleClientToken;
}

/**
 * 获取所有可用价格
 */
export async function getPrices(): Promise<
  Array<{
    plan: string;
    interval: string;
    amount: number;
    currency: string;
    priceId: string;
  }>
> {
  const prices = await prisma.price.findMany({
    where: { isActive: true, provider: "paddle" },
    orderBy: { amount: "asc" },
  });

  return prices.map((p) => ({
    plan: p.plan,
    interval: p.interval,
    amount: p.amount,
    currency: p.currency,
    priceId: p.providerPriceId,
  }));
}

/**
 * 创建 Paddle Checkout（使用 REST API）
 */
export async function createPaddleCheckout(
  priceId: string,
  userId: string,
  userEmail: string,
  plan: string,
  successUrl: string,
  cancelUrl: string
): Promise<{ checkoutId: string; url: string }> {
  const config = await prisma.paymentConfig.findUnique({
    where: { provider: "paddle" },
  });

  if (!config?.paddleApiKey) {
    throw new Error("Paddle API key not configured");
  }

  const isProduction = config.paddleApiKey.startsWith("live_");
  const baseUrl = isProduction ? "https://api.paddle.com" : "https://sandbox-api.paddle.com";

  const response = await fetch(`${baseUrl}/checkouts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.paddleApiKey}`,
    },
    body: JSON.stringify({
      items: [{ priceId, quantity: 1 }],
      customer: { email: userEmail },
      custom_data: { userId, plan },
      settings: {
        display_mode: "overlay",
        theme: "light",
        locale: "en",
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Paddle API error: ${error}`);
  }

  const json = (await response.json()) as { id: string; url: string };
  return {
    checkoutId: json.id,
    url: json.url,
  };
}

/**
 * 获取 Paddle Webhook 事件
 */
export async function getPaddleEvent(eventId: string) {
  const config = await prisma.paymentConfig.findUnique({
    where: { provider: "paddle" },
  });

  if (!config?.paddleApiKey) {
    throw new Error("Paddle API key not configured");
  }

  const isProduction = config.paddleApiKey.startsWith("live_");
  const baseUrl = isProduction ? "https://api.paddle.com" : "https://sandbox-api.paddle.com";

  const response = await fetch(`${baseUrl}/events/${eventId}`, {
    headers: {
      Authorization: `Bearer ${config.paddleApiKey}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch Paddle event");
  }

  return response.json();
}

// Paddle Webhook 事件类型
export type PaddleEventType =
  | "subscription.created"
  | "subscription.activated"
  | "subscription.updated"
  | "subscription.canceled"
  | "subscription.past_due"
  | "transaction.completed"
  | "transaction.payment_failed";

export interface PaddleWebhookPayload {
  event_type: PaddleEventType;
  data: {
    id: string;
    customer_id?: string;
    subscription_id?: string;
    items?: Array<{
      price?: {
        id: string;
      };
    }>;
    custom_data?: {
      userId?: string;
      plan?: string;
    };
  };
}
