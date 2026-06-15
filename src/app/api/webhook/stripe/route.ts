import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getPlanFromPriceId } from "@/lib/stripe";

const stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2026-05-27.dahlia",
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripeInstance.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;
      const plan = session.metadata?.plan;

      if (userId && plan) {
        const subscriptionId = session.subscription as string;

        const subscription = await stripeInstance.subscriptions.retrieve(subscriptionId);
        const priceId = subscription.items.data[0]?.price.id || "";
        const periodStart = subscription.items.data[0]?.current_period_start;
        const periodEnd = subscription.items.data[0]?.current_period_end;

        await prisma.user.update({
          where: { id: userId },
          data: { plan: plan as never },
        });

        await prisma.userSubscription.create({
          data: {
            userId,
            stripeSubscriptionId: subscriptionId,
            stripePriceId: priceId,
            plan: plan as never,
            status: subscription.status,
            currentPeriodStart: periodStart ? new Date(periodStart * 1000) : new Date(),
            currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : new Date(),
          },
        });
      }
      break;
    }

    case "customer.subscription.updated": {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer as string;

      const user = await prisma.user.findFirst({
        where: { stripeCustomerId: customerId },
      });

      if (user) {
        const priceId = subscription.items.data[0]?.price.id || "";
        const newPlan = getPlanFromPriceId(priceId);
        const periodStart = subscription.items.data[0]?.current_period_start;
        const periodEnd = subscription.items.data[0]?.current_period_end;

        await prisma.user.update({
          where: { id: user.id },
          data: { plan: newPlan },
        });

        await prisma.userSubscription.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: subscription.status,
            plan: newPlan,
            currentPeriodStart: periodStart ? new Date(periodStart * 1000) : new Date(),
            currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : new Date(),
          },
        });
      }
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer as string;

      const user = await prisma.user.findFirst({
        where: { stripeCustomerId: customerId },
      });

      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { plan: "free" },
        });

        await prisma.userSubscription.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: { status: "canceled", canceledAt: new Date() },
        });
      }
      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId = invoice.customer as string;

      const user = await prisma.user.findFirst({
        where: { stripeCustomerId: customerId },
      });

      if (user) {
        await prisma.userSubscription.updateMany({
          where: { userId: user.id, status: "active" },
          data: { status: "past_due" },
        });
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
