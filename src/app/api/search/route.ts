import { NextResponse } from "next/server";
import { searchSignals, SearchFilters } from "@/lib/search";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const filters: SearchFilters = {
    q: searchParams.get("q") || "",
    category: searchParams.get("category") || undefined,
    from: searchParams.get("from") || undefined,
    to: searchParams.get("to") || undefined,
    minScore: searchParams.get("minScore") ? parseInt(searchParams.get("minScore")!) : undefined,
    sortBy: (searchParams.get("sortBy") as SearchFilters["sortBy"]) || "relevance",
    page: parseInt(searchParams.get("page") || "1"),
    limit: Math.min(parseInt(searchParams.get("limit") || "20"), 50),
  };

  if (!filters.q || filters.q.trim().length === 0) {
    return NextResponse.json({ signals: [], total: 0, page: 1, limit: filters.limit });
  }

  try {
    const result = await searchSignals(filters);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Search failed:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
