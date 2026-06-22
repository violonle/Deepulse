import { getUserId } from "@/lib/auth";
import { hasAccess, getUserPlan } from "@/lib/plan-gate";

export async function getPremiumAccess() {
  const userId = await getUserId();
  if (!userId) {
    return { userId: null, plan: "free" as const, hasPremium: false };
  }

  const plan = await getUserPlan(userId);
  return {
    userId,
    plan,
    hasPremium: hasAccess(plan, "premium"),
  };
}
