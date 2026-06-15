import { FollowEntityType, Prisma, UserPlan } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hasAccess } from "@/lib/plan-gate";

export const FREE_FOLLOW_LIMIT = 20;

const followTypes = new Set<FollowEntityType>(["company", "topic", "trend"]);

export function isFollowEntityType(value: unknown): value is FollowEntityType {
  return typeof value === "string" && followTypes.has(value as FollowEntityType);
}

export function normalizeEntityId(value: string) {
  return value.trim();
}

export function normalizeCompanyName(value: string) {
  return value.trim().toLowerCase();
}

export function extractEntityCompanies(entities: Prisma.JsonValue | null | undefined) {
  if (!entities || typeof entities !== "object" || Array.isArray(entities)) {
    return [];
  }

  const companies = (entities as { companies?: unknown }).companies;
  if (!Array.isArray(companies)) {
    return [];
  }

  return companies.filter((company): company is string => typeof company === "string");
}

export function matchesCompanyFollow(
  entities: Prisma.JsonValue | null | undefined,
  company: string
) {
  const normalizedCompany = normalizeCompanyName(company);
  if (!normalizedCompany) return false;

  return extractEntityCompanies(entities).some(
    (entityCompany) => normalizeCompanyName(entityCompany) === normalizedCompany
  );
}

export async function canAddFollow(userId: string, plan: UserPlan) {
  if (hasAccess(plan, "premium")) {
    return { allowed: true, limit: null, count: null };
  }

  const count = await prisma.userFollow.count({ where: { userId } });
  return { allowed: count < FREE_FOLLOW_LIMIT, limit: FREE_FOLLOW_LIMIT, count };
}

export async function getUserFollows(userId: string) {
  return prisma.userFollow.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getFollowedSignals(userId: string, limit = 30) {
  const follows = await getUserFollows(userId);
  const topicIds = follows
    .filter((item) => item.entityType === "topic")
    .map((item) => item.entityId);
  const trendIds = follows
    .filter((item) => item.entityType === "trend")
    .map((item) => item.entityId);
  const companies = follows
    .filter((item) => item.entityType === "company")
    .map((item) => item.entityId);

  if (topicIds.length === 0 && trendIds.length === 0 && companies.length === 0) {
    return [];
  }

  const signalInclude = {
    article: {
      include: {
        source: true,
      },
    },
    topicSignals: {
      include: { topic: true },
      take: 3,
    },
    trendSignals: {
      include: { trend: true },
      take: 3,
    },
  } satisfies Prisma.SignalInclude;

  const structuredCompanySignals =
    companies.length > 0
      ? (
          await prisma.signal.findMany({
            where: { entities: { not: Prisma.JsonNull } },
            include: signalInclude,
            orderBy: [{ overallScore: "desc" }, { createdAt: "desc" }],
            take: Math.max(limit * 10, 100),
          })
        ).filter((signal) =>
          companies.some((company) => matchesCompanyFollow(signal.entities, company))
        )
      : [];

  const companyFallbackFilters: Prisma.SignalWhereInput[] = companies.map((company) => ({
    OR: [
      { article: { title: { contains: company, mode: "insensitive" as const } } },
      { summary: { contains: company, mode: "insensitive" as const } },
    ],
  }));
  const filters: Prisma.SignalWhereInput[] = [
    topicIds.length > 0 ? { topicSignals: { some: { topicId: { in: topicIds } } } } : undefined,
    trendIds.length > 0 ? { trendSignals: { some: { trendId: { in: trendIds } } } } : undefined,
    ...companyFallbackFilters,
  ].filter(Boolean) as Prisma.SignalWhereInput[];

  const relationshipSignals = await prisma.signal.findMany({
    where: {
      OR: filters,
    },
    include: signalInclude,
    orderBy: [{ overallScore: "desc" }, { createdAt: "desc" }],
    take: limit,
  });

  return [...structuredCompanySignals, ...relationshipSignals]
    .filter(
      (signal, index, signals) => signals.findIndex((item) => item.id === signal.id) === index
    )
    .slice(0, limit);
}
