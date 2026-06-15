import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { addSubscriber } from "@/lib/beehiiv";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }

    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email },
    });

    if (existing && existing.status === "active") {
      return NextResponse.json({ message: "Already subscribed" });
    }

    let beehiivId: string | undefined;
    try {
      const result = await addSubscriber(email);
      beehiivId = result.id;
    } catch (err) {
      console.error("Beehiiv subscription error:", err);
    }

    if (existing) {
      await prisma.newsletterSubscriber.update({
        where: { email },
        data: {
          status: "active",
          beehiivSubscriberId: beehiivId,
          subscribedAt: new Date(),
          unsubscribedAt: null,
        },
      });
    } else {
      await prisma.newsletterSubscriber.create({
        data: {
          email,
          beehiivSubscriberId: beehiivId,
          status: "active",
        },
      });
    }

    return NextResponse.json({ message: "Successfully subscribed" });
  } catch (error) {
    console.error("Subscription failed:", error);
    return NextResponse.json({ error: "Subscription failed" }, { status: 500 });
  }
}
