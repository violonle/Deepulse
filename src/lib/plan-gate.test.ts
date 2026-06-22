import { describe, it, expect } from "vitest";
import { normalizePlan, hasAccess } from "@/lib/plan-gate";
import type { UserPlan } from "@prisma/client";

describe("normalizePlan", () => {
  it("returns 'free' for free plan", () => {
    expect(normalizePlan("free")).toBe("free");
  });

  it("returns 'premium' for premium plan", () => {
    expect(normalizePlan("premium")).toBe("premium");
  });

  it("returns 'premium' for pro plan (legacy)", () => {
    expect(normalizePlan("pro")).toBe("premium");
  });

  it("returns 'premium' for intelligence plan (legacy)", () => {
    expect(normalizePlan("intelligence")).toBe("premium");
  });
});

describe("hasAccess", () => {
  it("free user cannot access premium features", () => {
    expect(hasAccess("free", "premium")).toBe(false);
  });

  it("free user can access free features", () => {
    expect(hasAccess("free", "free")).toBe(true);
  });

  it("premium user can access premium features", () => {
    expect(hasAccess("premium", "premium")).toBe(true);
  });

  it("premium user can access free features", () => {
    expect(hasAccess("premium", "free")).toBe(true);
  });

  it("pro user (legacy) can access premium features", () => {
    expect(hasAccess("pro", "premium")).toBe(true);
  });

  it("intelligence user (legacy) can access premium features", () => {
    expect(hasAccess("intelligence", "premium")).toBe(true);
  });

  it("pro user (legacy) can access free features", () => {
    expect(hasAccess("pro", "free")).toBe(true);
  });

  it("intelligence user (legacy) can access free features", () => {
    expect(hasAccess("intelligence", "free")).toBe(true);
  });

  it("all paid plans have equal access level", () => {
    const paidPlans: UserPlan[] = ["premium", "pro", "intelligence"];
    for (const plan of paidPlans) {
      expect(hasAccess(plan, "premium")).toBe(true);
      expect(hasAccess(plan, "free")).toBe(true);
    }
  });
});
