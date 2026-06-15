import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

// 获取所有 Providers
export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const providers = await prisma.aIProvider.findMany({
      orderBy: [{ isDefault: "desc" }, { name: "asc" }],
    });

    // 获取每个 Provider 的模型
    const models: Record<string, any[]> = {};
    for (const provider of providers) {
      const providerModels = await prisma.aIModel.findMany({
        where: { providerId: provider.id },
        orderBy: [{ isDefault: "desc" }, { name: "asc" }],
      });
      models[provider.id] = providerModels;
    }

    return NextResponse.json({ providers, models });
  } catch (error) {
    console.error("[AI Providers] Error:", error);
    return NextResponse.json({ error: "Failed to fetch providers" }, { status: 500 });
  }
}

// 创建 Provider
export async function POST(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { name, type, apiKey, apiBaseUrl, defaultModel, isDefault, isActive } =
      await request.json();

    if (!name || !type || !defaultModel) {
      return NextResponse.json(
        { error: "Name, type, and defaultModel are required" },
        { status: 400 }
      );
    }

    // 如果设为默认，需要取消其他默认
    if (isDefault) {
      await prisma.aIProvider.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      });
    }

    const provider = await prisma.aIProvider.create({
      data: {
        name,
        type: type as any,
        apiKey,
        apiBaseUrl,
        defaultModel,
        isDefault: isDefault || false,
        isActive: isActive !== false,
      },
    });

    return NextResponse.json(provider);
  } catch (error) {
    console.error("[AI Providers] Error:", error);
    return NextResponse.json({ error: "Failed to create provider" }, { status: 500 });
  }
}

// 更新 Provider
export async function PUT(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { id, name, type, apiKey, apiBaseUrl, defaultModel, isDefault, isActive } =
      await request.json();

    if (!id) {
      return NextResponse.json({ error: "Provider ID is required" }, { status: 400 });
    }

    // 如果设为默认，需要取消其他默认
    if (isDefault) {
      await prisma.aIProvider.updateMany({
        where: { isDefault: true, NOT: { id } },
        data: { isDefault: false },
      });
    }

    const provider = await prisma.aIProvider.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(type && { type: type as any }),
        ...(apiKey !== undefined && { apiKey }),
        ...(apiBaseUrl !== undefined && { apiBaseUrl }),
        ...(defaultModel && { defaultModel }),
        ...(isDefault !== undefined && { isDefault }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json(provider);
  } catch (error) {
    console.error("[AI Providers] Error:", error);
    return NextResponse.json({ error: "Failed to update provider" }, { status: 500 });
  }
}

// 删除 Provider
export async function DELETE(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Provider ID is required" }, { status: 400 });
    }

    await prisma.aIProvider.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[AI Providers] Error:", error);
    return NextResponse.json({ error: "Failed to delete provider" }, { status: 500 });
  }
}
