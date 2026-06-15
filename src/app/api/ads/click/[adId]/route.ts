import { NextRequest } from "next/server";
import { trackClick } from "@/lib/ads";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ adId: string }> }
) {
  const { adId } = await params;

  try {
    const ad = await prisma.advertisement.findUnique({
      where: { id: adId },
      select: { targetUrl: true },
    });

    if (!ad || !ad.targetUrl) {
      return new Response("Not found", { status: 404 });
    }

    await trackClick(adId);

    return Response.redirect(ad.targetUrl, 302);
  } catch (error) {
    console.error("Click tracking failed:", error);
    return new Response("Error", { status: 500 });
  }
}
