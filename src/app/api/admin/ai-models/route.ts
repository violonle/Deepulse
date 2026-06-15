import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

// 获取所有 Models (按 Provider)
export async function GET(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { searchParams } = new URL(request.url);
    const providerId = searchParams.get("providerId");

    const where = providerId ? { providerId } : {};

    const models = await prisma.aIModel.findMany({
      where,
      include: { provider: { select: { name: true } } },
      orderBy: [{ provider: { name: "asc" } }, { isDefault: "desc" }, { name: "asc" }],
    });

    return NextResponse.json(models);
  } catch (error) {
    console.error("[AI Models] Error:", error);
    return NextResponse.json({ error: "Failed to fetch models" }, { status: 500 });
  }
}

// 创建 Model
export async function POST(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const {
      providerId,
      name,
      modelId,
      contextWindow,
      inputCostPer1M,
      outputCostPer1M,
      isDefault,
      isActive,
    } = await request.json();

    if (!providerId || !name || !modelId) {
      return NextResponse.json(
        { error: "ProviderId, name, and modelId are required" },
        { status: 400 }
      );
    }

    // 如果设为默认，需要取消该 Provider 的其他默认
    if (isDefault) {
      await prisma.aIModel.updateMany({
        where: { providerId, isDefault: true },
        data: { isDefault: false },
      });
    }

    const model = await prisma.aIModel.create({
      data: {
        providerId,
        name,
        modelId,
        contextWindow: contextWindow || 128000,
        inputCostPer1M: inputCostPer1M || 0,
        outputCostPer1M: outputCostPer1M || 0,
        isDefault: isDefault || false,
        isActive: isActive !== false,
      },
    });

    return NextResponse.json(model);
  } catch (error) {
    console.error("[AI Models] Error:", error);
    return NextResponse.json({ error: "Failed to create model" }, { status: 500 });
  }
}

// 更新 Model
export async function PUT(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const {
      id,
      name,
      modelId,
      contextWindow,
      inputCostPer1M,
      outputCostPer1M,
      isDefault,
      isActive,
    } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "Model ID is required" }, { status: 400 });
    }

    // 获取当前 Model 以确定 providerId
    const existingModel = await prisma.aIModel.findUnique({ where: { id } });
    if (!existingModel) {
      return NextResponse.json({ error: "Model not found" }, { status: 404 });
    }

    // 如果设为默认，需要取消同 Provider 的其他默认
    if (isDefault) {
      await prisma.aIModel.updateMany({
        where: { providerId: existingModel.providerId, isDefault: true, NOT: { id } },
        data: { isDefault: false },
      });
    }

    const model = await prisma.aIModel.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(modelId && { modelId }),
        ...(contextWindow && { contextWindow }),
        ...(inputCostPer1M !== undefined && { inputCostPer1M }),
        ...(outputCostPer1M !== undefined && { outputCostPer1M }),
        ...(isDefault !== undefined && { isDefault }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json(model);
  } catch (error) {
    console.error("[AI Models] Error:", error);
    return NextResponse.json({ error: "Failed to update model" }, { status: 500 });
  }
}

// 删除 Model
export async function DELETE(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Model ID is required" }, { status: 400 });
    }

    await prisma.aIModel.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[AI Models] Error:", error);
    return NextResponse.json({ error: "Failed to delete model" }, { status: 500 });
  }
}
