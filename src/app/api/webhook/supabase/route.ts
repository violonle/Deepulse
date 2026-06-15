import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const WEBHOOK_SECRET = process.env.SUPABASE_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error("Missing SUPABASE_WEBHOOK_SECRET");
    return NextResponse.json({ error: "Missing webhook secret" }, { status: 500 });
  }

  const body = await req.json();
  const eventType = body.type;

  if (eventType === "INSERT" && body.table === "users") {
    const user = body.record;
    const email = user.email;

    if (!email) {
      return NextResponse.json({ error: "No email found" }, { status: 400 });
    }

    try {
      await prisma.user.create({
        data: {
          id: user.id,
          email,
          name: user.raw_user_meta_data?.full_name || null,
        },
      });
    } catch (error) {
      console.error("Error creating user:", error);
    }
  }

  if (eventType === "UPDATE" && body.table === "users") {
    const user = body.record;
    const email = user.email;

    try {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          email: email || undefined,
          name: user.raw_user_meta_data?.full_name || undefined,
        },
      });
    } catch (error) {
      console.error("Error updating user:", error);
    }
  }

  if (eventType === "DELETE" && body.table === "users") {
    const user = body.record;

    try {
      await prisma.user.delete({
        where: { id: user.id },
      });
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  }

  return NextResponse.json({ received: true });
}
