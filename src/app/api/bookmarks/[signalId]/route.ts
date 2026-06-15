import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { trackEvent } from "@/lib/personalization";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ signalId: string }> }
) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { signalId } = await params;
  const signal = await prisma.signal.findUnique({
    where: { id: signalId },
    select: { category: true },
  });

  await prisma.bookmark.deleteMany({
    where: { userId, signalId },
  });

  await trackEvent({
    userId,
    eventType: "bookmark_remove",
    signalId,
    category: signal?.category,
  });

  return NextResponse.json({ success: true });
}
