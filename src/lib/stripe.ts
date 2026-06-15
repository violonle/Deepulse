import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2026-05-27.dahlia",
});

export const PLANS = {
  premium: {
    name: "Deepulse Premium",
    monthly: { priceId: "", amount: 2900 },
    yearly: { priceId: "", amount: 29900 },
  },
} as const;

export type PlanType = "free" | "premium";

export function getPlanFromPriceId(priceId: string): PlanType {
  if (priceId === PLANS.premium.monthly.priceId || priceId === PLANS.premium.yearly.priceId) {
    return "premium";
  }
  return "free";
}
