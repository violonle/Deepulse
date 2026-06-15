import { NextResponse } from "next/server";
import { getHomepageFeed, getLatestFeed, getTrendingFeed, getCategoryFeed } from "@/lib/ranking";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const sort = searchParams.get("sort") || "score";
  const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 50);

  try {
    let signals;

    if (category) {
      signals = await getCategoryFeed(category, limit);
    } else if (sort === "latest") {
      signals = await getLatestFeed(limit);
    } else if (sort === "trending") {
      signals = await getTrendingFeed(limit);
    } else {
      signals = await getHomepageFeed(limit);
    }

    return NextResponse.json({ signals, total: signals.length });
  } catch (error) {
    console.error("Failed to fetch signals:", error);
    return NextResponse.json({ error: "Failed to fetch signals" }, { status: 500 });
  }
}
