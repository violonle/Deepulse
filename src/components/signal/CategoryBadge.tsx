const categoryColors: Record<string, string> = {
  ai: "border-[var(--accent)] text-[var(--accent)]",
  ev: "border-[var(--border)] text-[var(--muted)]",
  energy: "border-[var(--border)] text-[var(--muted)]",
  climate_tech: "border-[var(--accent)] text-[var(--accent)]",
  robotics: "border-[var(--border)] text-[var(--muted)]",
  semiconductors: "border-[var(--border)] text-[var(--muted)]",
  space: "border-[var(--border)] text-[var(--muted)]",
};

const categoryLabels: Record<string, string> = {
  ai: "AI",
  ev: "EV",
  energy: "Energy",
  climate_tech: "Climate Tech",
  robotics: "Robotics",
  semiconductors: "Semiconductors",
  space: "Space",
};

export function CategoryBadge({ category }: { category: string }) {
  const colorClass = categoryColors[category] || "border-[var(--border)] text-[var(--muted)]";
  const label = categoryLabels[category] || category;

  return (
    <span
      className={`inline-block border px-2 py-0.5 text-[10px] font-medium tracking-[0.08em] uppercase ${colorClass}`}
    >
      {label}
    </span>
  );
}
