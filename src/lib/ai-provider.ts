import OpenAI from "openai";
import { prisma } from "@/lib/prisma";

// AI 客户端单例缓存
const clients: Map<string, OpenAI> = new Map();

export interface AIProviderConfig {
  id: string;
  name: string;
  type: string;
  apiKey?: string;
  apiBaseUrl?: string;
  defaultModel: string;
}

/**
 * 获取默认的 AI Provider
 */
export async function getDefaultProvider(): Promise<AIProviderConfig | null> {
  const provider = await prisma.aIProvider.findFirst({
    where: { isDefault: true, isActive: true },
  });

  if (!provider) return null;

  return {
    id: provider.id,
    name: provider.name,
    type: provider.type,
    apiKey: provider.apiKey || undefined,
    apiBaseUrl: provider.apiBaseUrl || undefined,
    defaultModel: provider.defaultModel,
  };
}

/**
 * 获取指定 Provider
 */
export async function getProvider(providerId: string): Promise<AIProviderConfig | null> {
  const provider = await prisma.aIProvider.findUnique({
    where: { id: providerId, isActive: true },
  });

  if (!provider) return null;

  return {
    id: provider.id,
    name: provider.name,
    type: provider.type,
    apiKey: provider.apiKey || undefined,
    apiBaseUrl: provider.apiBaseUrl || undefined,
    defaultModel: provider.defaultModel,
  };
}

/**
 * 获取指定类型的 Provider
 */
export async function getProviderByType(type: string): Promise<AIProviderConfig | null> {
  const provider = await prisma.aIProvider.findFirst({
    where: { type: type as any, isActive: true },
  });

  if (!provider) return null;

  return {
    id: provider.id,
    name: provider.name,
    type: provider.type,
    apiKey: provider.apiKey || undefined,
    apiBaseUrl: provider.apiBaseUrl || undefined,
    defaultModel: provider.defaultModel,
  };
}

/**
 * 获取 AI 客户端（OpenAI 兼容接口）
 */
export async function getAIClient(providerId?: string): Promise<OpenAI> {
  const cacheKey = providerId || "default";

  if (clients.has(cacheKey)) {
    return clients.get(cacheKey)!;
  }

  let config: AIProviderConfig | null;

  if (providerId) {
    config = await getProvider(providerId);
  } else {
    config = await getDefaultProvider();
  }

  if (!config) {
    // 回退到环境变量
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("No AI provider configured and OPENAI_API_KEY not set");
    }
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    clients.set("fallback", client);
    return client;
  }

  const client = new OpenAI({
    apiKey: config.apiKey,
    baseURL: config.apiBaseUrl,
  });

  clients.set(cacheKey, client);
  return client;
}

/**
 * 获取所有 Provider
 */
export async function getAllProviders() {
  return prisma.aIProvider.findMany({
    where: { isActive: true },
    orderBy: { isDefault: "desc" },
  });
}

/**
 * 获取 Provider 的所有模型
 */
export async function getProviderModels(providerId: string) {
  return prisma.aIModel.findMany({
    where: { providerId, isActive: true },
    orderBy: { isDefault: "desc" },
  });
}

/**
 * 获取默认模型
 */
export async function getDefaultModel(providerId?: string): Promise<string | null> {
  let targetProviderId = providerId;
  let providerDefaultModel: string | null = null;

  if (!targetProviderId) {
    const provider = await getDefaultProvider();
    targetProviderId = provider?.id || undefined;
    providerDefaultModel = provider?.defaultModel || null;
  } else {
    const provider = await getProvider(targetProviderId);
    providerDefaultModel = provider?.defaultModel || null;
  }

  if (!targetProviderId) return providerDefaultModel;

  const model = await prisma.aIModel.findFirst({
    where: { providerId: targetProviderId, isDefault: true },
  });

  return model?.modelId || providerDefaultModel;
}

/**
 * 清除客户端缓存（用于配置更新后）
 */
export function clearClientCache() {
  clients.clear();
}
