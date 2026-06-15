import { NextResponse } from "next/server";
import { getActiveAd, AdSlotType } from "@/lib/ads";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slot = searchParams.get("slot") as AdSlotType | null;

  if (!slot) {
    return NextResponse.json({ error: "Slot parameter required" }, { status: 400 });
  }

  try {
    const ad = await getActiveAd(slot);
    return NextResponse.json({ ad: ad || null });
  } catch (error) {
    console.error("Failed to fetch ad:", error);
    return NextResponse.json({ ad: null });
  }
}
