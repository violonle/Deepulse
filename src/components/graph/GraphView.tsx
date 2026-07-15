"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { Maximize2, Minus, Plus } from "lucide-react";
import * as d3 from "d3";

export type GraphNode = {
  id: string;
  name: string;
  type: string;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
};

export type GraphLink = {
  source: string | GraphNode;
  target: string | GraphNode;
  relationType: string;
  confidence: number;
};

const TYPE_COLORS: Record<string, string> = {
  company: "#111827",
  product: "#2563eb",
  technology: "#7c3aed",
  person: "#d97706",
  event: "#db2777",
};

const TYPE_NAMES: Record<string, string> = {
  company: "Company",
  product: "Product",
  technology: "Technology",
  person: "Person",
  event: "Event",
};

export default function GraphView({
  nodes,
  links,
  onNodeClick,
}: {
  nodes: GraphNode[];
  links: GraphLink[];
  onNodeClick?: (node: GraphNode) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const svgRef = useRef<d3.Selection<SVGSVGElement, unknown, null, undefined> | null>(null);
  const graphData = useMemo(
    () => ({
      nodes: nodes.map((node) => ({ ...node })),
      links: links.map((link) => ({ ...link })),
    }),
    [links, nodes]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || graphData.nodes.length === 0) return;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(Math.min(width * 0.62, 680), 460);
    d3.select(container).selectAll("svg").remove();

    const svg = d3
      .select(container)
      .append("svg")
      .attr("width", "100%")
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", "Interactive news entity relationship graph");
    const viewport = svg.append("g");
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.35, 3])
      .on("zoom", (event) => viewport.attr("transform", event.transform));
    svg.call(zoom);
    zoomRef.current = zoom;
    svgRef.current = svg;

    const simulation = d3
      .forceSimulation<GraphNode>(graphData.nodes)
      .force(
        "link",
        d3
          .forceLink<GraphNode, GraphLink>(graphData.links)
          .id((node) => node.id)
          .distance(105)
      )
      .force("charge", d3.forceManyBody().strength(-260))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide(30));

    const link = viewport
      .append("g")
      .attr("stroke", "var(--border-strong)")
      .attr("stroke-opacity", 0.72)
      .selectAll("line")
      .data(graphData.links)
      .join("line")
      .attr("stroke-width", (item) => Math.max(1, Math.min(item.confidence * 2, 3)));

    const node = viewport
      .append("g")
      .selectAll<SVGGElement, GraphNode>("g")
      .data(graphData.nodes)
      .join("g")
      .attr("cursor", "pointer")
      .call(
        d3
          .drag<SVGGElement, GraphNode>()
          .on("start", (event) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            event.subject.fx = event.subject.x;
            event.subject.fy = event.subject.y;
          })
          .on("drag", (event) => {
            event.subject.fx = event.x;
            event.subject.fy = event.y;
          })
          .on("end", (event) => {
            if (!event.active) simulation.alphaTarget(0);
            event.subject.fx = null;
            event.subject.fy = null;
          })
      )
      .on("click", (event, item) => {
        event.stopPropagation();
        onNodeClick?.(item);
      });

    node
      .append("circle")
      .attr("r", 13)
      .attr("fill", (item) => TYPE_COLORS[item.type] || "#64748b")
      .attr("stroke", "var(--background)")
      .attr("stroke-width", 3);
    node.append("title").text((item) => `${item.name} - ${TYPE_NAMES[item.type] || item.type}`);
    node
      .append("text")
      .attr("x", 19)
      .attr("y", 3)
      .attr("fill", "var(--foreground)")
      .attr("font-size", 11)
      .attr("font-weight", 600)
      .text((item) => (item.name.length > 20 ? `${item.name.slice(0, 19)}...` : item.name));
    node
      .append("text")
      .attr("x", 19)
      .attr("y", 16)
      .attr("fill", "var(--muted)")
      .attr("font-size", 9)
      .text((item) => TYPE_NAMES[item.type] || item.type);

    simulation.on("tick", () => {
      link
        .attr("x1", (item) => (item.source as GraphNode).x || 0)
        .attr("y1", (item) => (item.source as GraphNode).y || 0)
        .attr("x2", (item) => (item.target as GraphNode).x || 0)
        .attr("y2", (item) => (item.target as GraphNode).y || 0);
      node.attr("transform", (item) => `translate(${item.x || 0},${item.y || 0})`);
    });

    return () => {
      simulation.stop();
    };
  }, [graphData, onNodeClick]);

  const applyZoom = (direction: "in" | "out" | "reset") => {
    if (!zoomRef.current || !svgRef.current) return;
    if (direction === "reset") {
      svgRef.current.transition().duration(180).call(zoomRef.current.transform, d3.zoomIdentity);
      return;
    }
    svgRef.current
      .transition()
      .duration(180)
      .call(zoomRef.current.scaleBy, direction === "in" ? 1.25 : 0.8);
  };

  return (
    <div className="relative min-h-[460px] overflow-hidden border border-[var(--border)] bg-[var(--muted-soft)]">
      <div className="absolute top-3 right-3 z-10 flex border border-[var(--border)] bg-[var(--card)]">
        <button
          type="button"
          title="Zoom in"
          aria-label="Zoom in"
          onClick={() => applyZoom("in")}
          className="flex h-9 w-9 items-center justify-center border-r border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Zoom out"
          aria-label="Zoom out"
          onClick={() => applyZoom("out")}
          className="flex h-9 w-9 items-center justify-center border-r border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Reset view"
          aria-label="Reset view"
          onClick={() => applyZoom("reset")}
          className="flex h-9 w-9 items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>
      <div ref={containerRef} className="w-full" />
    </div>
  );
}

const LEGEND_TYPES = [
  { type: "all", label: "All", color: "#64748b" },
  ...Object.entries(TYPE_COLORS).map(([type, color]) => ({
    type,
    label: TYPE_NAMES[type],
    color,
  })),
];

export function GraphLegend({
  activeType = "all",
  getHref,
}: {
  activeType?: string;
  getHref?: (type: string) => string;
}) {
  return (
    <div className="flex flex-wrap gap-2 border-y border-[var(--border)] py-3">
      {LEGEND_TYPES.map(({ type, label, color }) => (
        <Link
          key={type}
          href={getHref ? getHref(type) : type === "all" ? "/graph" : `/graph?type=${type}`}
          className={`flex items-center gap-2 border px-2.5 py-1.5 text-xs font-medium transition ${
            activeType === type
              ? "border-[var(--foreground)] text-[var(--foreground)]"
              : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-strong)]"
          }`}
        >
          <span className="h-2.5 w-2.5" style={{ backgroundColor: color }} />
          {label}
        </Link>
      ))}
    </div>
  );
}
