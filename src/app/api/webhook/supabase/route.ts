import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const WEBHOOK_SECRET = process.env.SUPABASE_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error("Missing SUPABASE_WEBHOOK_SECRET");
    return NextResponse.json({ error: "Missing webhook secret" }, { status: 500 });
  }

  const signature = req.headers.get("x-webhook-signature");
  const body = await req.text();

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 401 });
  }

  const expectedSignature = crypto.createHmac("sha256", WEBHOOK_SECRET).update(body).digest("hex");
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const eventType = payload.type as string;

  if (eventType === "INSERT" && payload.table === "users") {
    const user = payload.record as Record<string, unknown>;
    const email = user.email as string;

    if (!email) {
      return NextResponse.json({ error: "No email found" }, { status: 400 });
    }

    try {
      await prisma.user.create({
        data: {
          id: user.id as string,
          email,
          name: ((user.raw_user_meta_data as Record<string, unknown>)?.full_name as string) || null,
        },
      });
    } catch (error) {
      console.error("Error creating user:", error);
    }
  }

  if (eventType === "UPDATE" && payload.table === "users") {
    const user = payload.record as Record<string, unknown>;
    const email = user.email as string;

    try {
      await prisma.user.update({
        where: { id: user.id as string },
        data: {
          email: email || undefined,
          name:
            ((user.raw_user_meta_data as Record<string, unknown>)?.full_name as string) ||
            undefined,
        },
      });
    } catch (error) {
      console.error("Error updating user:", error);
    }
  }

  if (eventType === "DELETE" && payload.table === "users") {
    const user = payload.record as Record<string, unknown>;

    try {
      await prisma.user.delete({
        where: { id: user.id as string },
      });
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  }

  return NextResponse.json({ received: true });
}
