import { prisma } from "@/lib/prisma";
import { UserPlan } from "@prisma/client";

const planHierarchy: Record<UserPlan, number> = {
  free: 0,
  premium: 1,
  pro: 1,
  intelligence: 1,
};

export function normalizePlan(plan: UserPlan): "free" | "premium" {
  return plan === "free" ? "free" : "premium";
}

export function hasAccess(userPlan: UserPlan, requiredPlan: UserPlan): boolean {
  return planHierarchy[userPlan] >= planHierarchy[requiredPlan];
}

export async function getUserPlan(userId: string): Promise<UserPlan> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { plan: true },
  });
  return user?.plan || "free";
}

export async function requirePlan(userId: string, requiredPlan: UserPlan): Promise<boolean> {
  const plan = await getUserPlan(userId);
  return hasAccess(plan, requiredPlan);
}
