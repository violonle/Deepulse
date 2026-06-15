import { UserPlan } from "@/types";

const planConfig: Record<UserPlan, { label: string; className: string }> = {
  free: {
    label: "Free",
    className: "border-[var(--border)] text-[var(--muted)]",
  },
  premium: {
    label: "Premium",
    className: "border-[var(--foreground)] text-[var(--foreground)]",
  },
  pro: {
    label: "Premium",
    className: "border-[var(--foreground)] text-[var(--foreground)]",
  },
  intelligence: {
    label: "Premium",
    className: "border-[var(--foreground)] text-[var(--foreground)]",
  },
};

export function PlanBadge({ plan }: { plan: UserPlan }) {
  const config = planConfig[plan];

  return (
    <span
      className={`inline-block border px-3 py-1 text-[10px] font-medium tracking-[0.08em] uppercase ${config.className}`}
    >
      {config.label}
    </span>
  );
}
