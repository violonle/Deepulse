import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function PUT(request: NextRequest) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;
  const body = await request.json();
  if (!body.id || !body.content || typeof body.content !== "object") {
    return NextResponse.json({ error: "id and content are required" }, { status: 400 });
  }
  const digest = await prisma.dailyDigest.update({
    where: { id: body.id },
    data: {
      ...(typeof body.title === "string" ? { title: body.title } : {}),
      content: body.content as Prisma.InputJsonValue,
    },
  });
  return NextResponse.json({ success: true, digest });
}
