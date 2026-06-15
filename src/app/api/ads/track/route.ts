import { NextResponse } from "next/server";
import { trackImpression } from "@/lib/ads";

export async function POST(request: Request) {
  try {
    const { adId, pageUrl } = await request.json();

    if (!adId) {
      return NextResponse.json({ error: "adId required" }, { status: 400 });
    }

    await trackImpression(adId, undefined, pageUrl);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to track impression:", error);
    return NextResponse.json({ error: "Failed to track" }, { status: 500 });
  }
}
