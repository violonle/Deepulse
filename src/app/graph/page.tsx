"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GitBranch } from "lucide-react";
import GraphView, {
  GraphLegend,
  type GraphLink,
  type GraphNode,
} from "@/components/graph/GraphView";
import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";

const CATEGORIES = [
  { value: "all", label: "All sectors" },
  { value: "ai", label: "AI & ML" },
  { value: "ev", label: "Electric Mobility" },
  { value: "energy", label: "Energy Systems" },
  { value: "climate_tech", label: "Climate Tech" },
  { value: "robotics", label: "Robotics" },
  { value: "semiconductors", label: "Semiconductors" },
  { value: "space", label: "Space Systems" },
];

function NewsGraphContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams.get("category") || "all";
  const type = searchParams.get("type") || "all";
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [links, setLinks] = useState<GraphLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const query = new URLSearchParams({ limit: "all" });
    if (category !== "all") query.set("category", category);
    if (type !== "all") query.set("type", type);
    setLoading(true);
    setError("");

    fetch(`/api/graph?${query.toString()}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load graph data");
        return response.json();
      })
      .then((data) => {
        setNodes(data.entities || []);
        setLinks(
          (data.relations || []).map(
            (relation: {
              fromEntityId: string;
              toEntityId: string;
              relationType: string;
              confidence: number;
            }) => ({
              source: relation.fromEntityId,
              target: relation.toEntityId,
              relationType: relation.relationType,
              confidence: relation.confidence,
            })
          )
        );
      })
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : "Unable to load graph")
      )
      .finally(() => setLoading(false));
  }, [category, type]);

  const filterHref = useCallback((nextCategory: string, nextType: string) => {
    const query = new URLSearchParams();
    if (nextCategory !== "all") query.set("category", nextCategory);
    if (nextType !== "all") query.set("type", nextType);
    return query.size ? `/graph?${query.toString()}` : "/graph";
  }, []);
  const handleNodeClick = useCallback(
    (node: GraphNode) => router.push(`/graph/entity/${node.id}`),
    [router]
  );
  const graphLinks = useMemo(
    () =>
      links.filter((link) => {
        const source = typeof link.source === "string" ? link.source : link.source.id;
        const target = typeof link.target === "string" ? link.target : link.target.id;
        return nodes.some((node) => node.id === source) && nodes.some((node) => node.id === target);
      }),
    [links, nodes]
  );

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Graph Scope">
            Relationships are derived from entities that appear together in published signals.
          </RailSection>
          <RailSection title="Continue Exploring">
            <Link href="/thread" className="inline-flex items-center gap-2 text-[var(--link)]">
              <GitBranch className="h-4 w-4" />
              Open News Threads
            </Link>
          </RailSection>
        </InfoRail>
      }
    >
      <PageHeader
        eyebrow="Discovery"
        title="News Graph"
        description="Explore the companies, people, and technologies connected across today's signal flow."
      />

      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((item) => (
          <Link
            key={item.value}
            href={filterHref(item.value, type)}
            className={`border px-3 py-1.5 text-xs font-medium transition ${
              category === item.value
                ? "border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)]"
                : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-strong)]"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
      <GraphLegend activeType={type} getHref={(nextType) => filterHref(category, nextType)} />
      <div className="mt-3 text-xs text-[var(--muted)]">
        {nodes.length} entities / {graphLinks.length} relationships
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="flex min-h-[460px] items-center justify-center border border-[var(--border)] text-sm text-[var(--muted)]">
            Loading graph...
          </div>
        ) : error ? (
          <div className="flex min-h-[460px] items-center justify-center border border-[var(--border)] text-sm text-[var(--muted)]">
            {error}
          </div>
        ) : nodes.length === 0 ? (
          <div className="flex min-h-[460px] flex-col items-center justify-center border border-dashed border-[var(--border)] text-sm text-[var(--muted)]">
            <p>No graph data is available for this filter.</p>
            <p className="mt-2 text-xs">Run entity sync from the admin graph page.</p>
          </div>
        ) : (
          <GraphView nodes={nodes} links={graphLinks} onNodeClick={handleNodeClick} />
        )}
      </div>
    </AppShell>
  );
}

export default function NewsGraphPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--muted)]">Loading graph...</div>}>
      <NewsGraphContent />
    </Suspense>
  );
}
