import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";
import { clearClientCache } from "@/lib/ai-provider";

// 获取配置
export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const paymentConfig = await prisma.paymentConfig.findUnique({
      where: { provider: "paddle" },
    });

    // 不返回敏感信息
    if (paymentConfig) {
      return NextResponse.json({
        provider: paymentConfig.provider,
        isActive: paymentConfig.isActive,
        paddleClientToken: paymentConfig.paddleClientToken ? "***configured***" : null,
        hasWebhookSecret: !!paymentConfig.paddleWebhookSecret,
      });
    }

    return NextResponse.json({
      provider: "paddle",
      isActive: false,
    });
  } catch (error) {
    console.error("[Payment Config] Error:", error);
    return NextResponse.json({ error: "Failed to fetch config" }, { status: 500 });
  }
}

// 更新配置
export async function PUT(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { provider, isActive, paddleApiKey, paddleClientToken, paddleWebhookSecret } =
      await request.json();

    // 如果传入了新的 API Key，则更新
    const updateData: any = {
      isActive: isActive !== false,
    };

    if (paddleApiKey) {
      updateData.paddleApiKey = paddleApiKey;
    }
    if (paddleClientToken !== undefined) {
      updateData.paddleClientToken = paddleClientToken;
    }
    if (paddleWebhookSecret !== undefined) {
      updateData.paddleWebhookSecret = paddleWebhookSecret;
    }

    const config = await prisma.paymentConfig.upsert({
      where: { provider: provider || "paddle" },
      create: {
        provider: provider || "paddle",
        ...updateData,
      },
      update: updateData,
    });

    // 清除 AI 客户端缓存（如果更新了配置）
    clearClientCache();

    return NextResponse.json({
      success: true,
      provider: config.provider,
      isActive: config.isActive,
    });
  } catch (error) {
    console.error("[Payment Config] Error:", error);
    return NextResponse.json({ error: "Failed to update config" }, { status: 500 });
  }
}

// 获取价格列表
export async function POST(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { action, ...data } = await request.json();

    if (action === "getPrices") {
      const prices = await prisma.price.findMany({
        where: { provider: "paddle" },
        orderBy: [{ plan: "asc" }, { interval: "asc" }],
      });
      return NextResponse.json(prices);
    }

    if (action === "createPrice") {
      const { plan, interval, providerPriceId, amount, currency, isActive } = data;

      const price = await prisma.price.create({
        data: {
          plan: plan as any,
          interval,
          provider: "paddle",
          providerPriceId,
          amount,
          currency: currency || "USD",
          isActive: isActive !== false,
        },
      });
      return NextResponse.json(price);
    }

    if (action === "updatePrice") {
      const { id, ...updateData } = data;
      const price = await prisma.price.update({
        where: { id },
        data: updateData,
      });
      return NextResponse.json(price);
    }

    if (action === "deletePrice") {
      const { id } = data;
      await prisma.price.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    console.error("[Payment Config] Error:", error);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}
