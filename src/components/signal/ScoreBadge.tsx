export function ScoreBadge({ score }: { score: number }) {
  const rounded = Math.round(score);
  let colorClass = "text-[var(--muted)]";

  if (rounded >= 80) colorClass = "text-[var(--score)]";
  else if (rounded >= 60) colorClass = "text-[var(--link)]";
  else if (rounded >= 40) colorClass = "text-[var(--risk)]";

  return <span className={`font-mono text-sm font-semibold ${colorClass}`}>{rounded}</span>;
}
