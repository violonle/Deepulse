import { NextResponse } from "next/server";
import { trackEvent } from "@/lib/personalization";
import { UserEventType } from "@prisma/client";
import { getUserId } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { eventType, signalId, category, searchQuery, sessionId } = await request.json();

    if (!eventType || !Object.values(UserEventType).includes(eventType)) {
      return NextResponse.json({ error: "Invalid eventType" }, { status: 400 });
    }

    const userId = await getUserId();

    await trackEvent({
      userId: userId ?? undefined,
      eventType,
      signalId,
      category,
      searchQuery,
      sessionId,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Event tracking failed:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
