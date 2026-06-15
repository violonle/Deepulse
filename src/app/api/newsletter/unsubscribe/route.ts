import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { removeSubscriber } from "@/lib/beehiiv";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");

  if (!email) {
    return NextResponse.json({ error: "Email required" }, { status: 400 });
  }

  try {
    const subscriber = await prisma.newsletterSubscriber.findUnique({
      where: { email },
    });

    if (!subscriber) {
      return NextResponse.json({ error: "Subscriber not found" }, { status: 404 });
    }

    try {
      await removeSubscriber(email);
    } catch (err) {
      console.error("Beehiiv unsubscribe error:", err);
    }

    await prisma.newsletterSubscriber.update({
      where: { email },
      data: {
        status: "unsubscribed",
        unsubscribedAt: new Date(),
      },
    });

    return new Response(
      `<!DOCTYPE html><html><head><title>Unsubscribed</title></head><body style="font-family:sans-serif;text-align:center;padding:80px 20px;">
        <h1>Successfully Unsubscribed</h1>
        <p>You have been unsubscribed from TechPulse newsletters.</p>
        <a href="/">Return to TechPulse</a>
      </body></html>`,
      { headers: { "Content-Type": "text/html" } }
    );
  } catch (error) {
    console.error("Unsubscribe failed:", error);
    return NextResponse.json({ error: "Unsubscribe failed" }, { status: 500 });
  }
}
