import type OpenAI from "openai";
import { getAIClient, getDefaultModel, getDefaultProvider, getProvider } from "@/lib/ai-provider";

export interface AIAnalysisResult {
  category: string;
  summary: string;
  why_it_matters: { points: string[] };
  tags: string[];
  entities: {
    companies: string[];
    people: string[];
    technologies: string[];
    countries: string[];
  };
  scores: {
    importance: number;
    novelty: number;
    trend: number;
    recency: number;
  };
}

const SYSTEM_PROMPT = `You are TechPulse AI, an intelligence analyst for the tech industry.

Your task is to analyze news articles and produce structured intelligence data.

Rules:
- Be objective and factual
- Do not copy original text
- Focus on impact and significance
- Use the provided categories exactly
- Extract all mentioned entities
- Score conservatively (most articles are 30-60)
- Output must be valid JSON matching the specified schema`;

function buildUserPrompt(title: string, sourceName: string, url: string, content?: string): string {
  const contentSection = content ? `\n\nFull text:\n${content.substring(0, 4000)}` : "";

  return `Analyze the following article:

Title: ${title}
Source: ${sourceName}
URL: ${url}${contentSection}

Produce a JSON object with:
1. category: one of [ai, ev, energy, climate_tech, robotics, semiconductors, space]
2. summary: 100-150 word objective summary
3. why_it_matters: object with "points" array of 3-5 bullet points
4. tags: array of 3-10 relevant tags
5. entities: object with companies, people, technologies, countries arrays
6. scores: object with importance (0-100), novelty (0-100), trend (0-100), recency (0-100)

Output format:
{
  "category": "...",
  "summary": "...",
  "why_it_matters": { "points": ["...", "...", "..."] },
  "tags": ["...", "...", "..."],
  "entities": {
    "companies": ["..."],
    "people": ["..."],
    "technologies": ["..."],
    "countries": ["..."]
  },
  "scores": {
    "importance": 50,
    "novelty": 50,
    "trend": 50,
    "recency": 80
  }
}`;
}

const VALID_CATEGORIES = [
  "ai",
  "ev",
  "energy",
  "climate_tech",
  "robotics",
  "semiconductors",
  "space",
];

const MAX_COMPLETION_TOKENS = parseInt(process.env.AI_PIPELINE_MAX_TOKENS || "4096", 10);

function extractJsonObject(content: string): string {
  const trimmed = content.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fenced?.[1]?.trim() || trimmed;

  if (candidate.startsWith("{") && candidate.endsWith("}")) {
    return candidate;
  }

  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start >= 0 && end > start) {
    return candidate.slice(start, end + 1);
  }

  return candidate;
}

function validateResult(result: unknown): result is AIAnalysisResult {
  if (typeof result !== "object" || result === null) return false;
  const obj = result as Record<string, unknown>;

  if (!VALID_CATEGORIES.includes(obj.category as string)) return false;
  if (typeof obj.summary !== "string" || obj.summary.length < 50) return false;
  if (
    typeof obj.why_it_matters !== "object" ||
    obj.why_it_matters === null ||
    !Array.isArray((obj.why_it_matters as Record<string, unknown>).points)
  )
    return false;

  const points = (obj.why_it_matters as { points: unknown[] }).points;
  if (points.length < 3 || points.length > 5) return false;

  if (!Array.isArray(obj.tags) || obj.tags.length < 3 || obj.tags.length > 10) return false;

  if (typeof obj.entities !== "object" || obj.entities === null) return false;
  const entities = obj.entities as Record<string, unknown>;
  if (!Array.isArray(entities.companies) || !Array.isArray(entities.people)) return false;
  if (!Array.isArray(entities.technologies) || !Array.isArray(entities.countries)) return false;

  if (typeof obj.scores !== "object" || obj.scores === null) return false;
  const scores = obj.scores as Record<string, unknown>;
  if (typeof scores.importance !== "number" || scores.importance < 0 || scores.importance > 100)
    return false;
  if (typeof scores.novelty !== "number" || scores.novelty < 0 || scores.novelty > 100)
    return false;
  if (typeof scores.trend !== "number" || scores.trend < 0 || scores.trend > 100) return false;
  if (typeof scores.recency !== "number" || scores.recency < 0 || scores.recency > 100)
    return false;

  return true;
}

async function callAI(
  model: string,
  title: string,
  sourceName: string,
  url: string,
  content?: string,
  providerId?: string,
  options: { jsonMode?: boolean } = {}
): Promise<{ result: AIAnalysisResult; inputTokens: number; outputTokens: number }> {
  const client = await getAIClient(providerId);

  const request: OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming = {
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserPrompt(title, sourceName, url, content) },
    ],
    temperature: 0.3,
    max_tokens: MAX_COMPLETION_TOKENS,
    stream: false,
  };

  if (options.jsonMode !== false) {
    request.response_format = { type: "json_object" };
  }

  const response = await client.chat.completions.create(request);

  const message = response.choices[0]?.message?.content;
  if (!message) throw new Error("Empty response from AI");

  const parsed = JSON.parse(extractJsonObject(message));
  if (!validateResult(parsed)) {
    throw new Error("Invalid response structure from AI");
  }

  return {
    result: parsed,
    inputTokens: response.usage?.prompt_tokens || 0,
    outputTokens: response.usage?.completion_tokens || 0,
  };
}

export async function analyzeArticle(
  title: string,
  sourceName: string,
  url: string,
  content?: string,
  providerId?: string
): Promise<{
  result: AIAnalysisResult;
  modelUsed: string;
  inputTokens: number;
  outputTokens: number;
}> {
  const provider = providerId ? await getProvider(providerId) : await getDefaultProvider();

  // 获取默认模型
  let model = await getDefaultModel(providerId);
  if (!model) {
    model = provider?.defaultModel || "gpt-4o-mini"; // 回退模型
  }

  try {
    const { result, inputTokens, outputTokens } = await callAI(
      model,
      title,
      sourceName,
      url,
      content,
      providerId
    );
    return { result, modelUsed: model, inputTokens, outputTokens };
  } catch (primaryError) {
    console.error("[AI] Primary model failed, trying fallback:", primaryError);

    if (provider && provider.type !== "openai" && provider.type !== "azure_openai") {
      const { result, inputTokens, outputTokens } = await callAI(
        model,
        title,
        sourceName,
        url,
        content,
        providerId,
        { jsonMode: false }
      );
      return { result, modelUsed: `${model}-plain-json`, inputTokens, outputTokens };
    }

    // 尝试回退模型
    const fallbackModel = model.includes("gpt-4") ? "gpt-4o-mini" : "gpt-4o";
    const { result, inputTokens, outputTokens } = await callAI(
      fallbackModel,
      title,
      sourceName,
      url,
      content,
      providerId
    );
    return { result, modelUsed: `${model}-fallback`, inputTokens, outputTokens };
  }
}
