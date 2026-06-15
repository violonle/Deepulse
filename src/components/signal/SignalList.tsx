import { SignalCard } from "./SignalCard";

interface Signal {
  id: string;
  slug: string;
  category: string;
  summary: string;
  overallScore: number;
  tags: string[];
  article: {
    title: string;
    publishedAt: string;
    source: { name: string };
  };
}

export function SignalList({ signals }: { signals: Signal[] }) {
  if (signals.length === 0) {
    return (
      <div className="border border-dashed border-[var(--border)] p-12 text-center text-sm text-[var(--muted)]">
        No signals found.
      </div>
    );
  }

  return (
    <div className="border-t border-[var(--border)]">
      {signals.map((signal) => (
        <SignalCard
          key={signal.id}
          id={signal.id}
          slug={signal.slug}
          category={signal.category}
          summary={signal.summary}
          overallScore={signal.overallScore}
          article={signal.article}
          tags={signal.tags}
        />
      ))}
    </div>
  );
}
