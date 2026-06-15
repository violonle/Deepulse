import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.id || !user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [dbUser, newsletterSubscriber] = await Promise.all([
    prisma.user.findUnique({
      where: { id: user.id },
      include: { interests: true },
    }),
    prisma.newsletterSubscriber.findUnique({
      where: { email: user.email },
    }),
  ]);

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: dbUser?.name ?? user.user_metadata?.name ?? null,
      plan: dbUser?.plan ?? "free",
      createdAt: dbUser?.createdAt ?? null,
    },
    interests: dbUser?.interests ?? [],
    newsletter: {
      status: newsletterSubscriber?.status ?? "unsubscribed",
      subscribedAt: newsletterSubscriber?.subscribedAt ?? null,
      unsubscribedAt: newsletterSubscriber?.unsubscribedAt ?? null,
    },
  });
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.id || !user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, newsletterStatus } = await request.json();
  const dbUser = await prisma.user.upsert({
    where: { id: user.id },
    update: {
      email: user.email,
      ...(typeof name === "string" && { name }),
      updatedAt: new Date(),
    },
    create: {
      id: user.id,
      email: user.email,
      name: typeof name === "string" ? name : null,
    },
  });

  if (newsletterStatus === "active" || newsletterStatus === "unsubscribed") {
    await prisma.newsletterSubscriber.upsert({
      where: { email: user.email },
      update: {
        status: newsletterStatus,
        subscribedAt: newsletterStatus === "active" ? new Date() : undefined,
        unsubscribedAt: newsletterStatus === "unsubscribed" ? new Date() : null,
      },
      create: {
        email: user.email,
        userId: dbUser.id,
        status: newsletterStatus,
        unsubscribedAt: newsletterStatus === "unsubscribed" ? new Date() : null,
      },
    });
  }

  return NextResponse.json({ success: true });
}
