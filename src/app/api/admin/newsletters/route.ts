import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function GET() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const newsletters = await prisma.newsletter.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ newsletters });
}

export async function PATCH(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { id, status } = await request.json();
  if (!id || !status) {
    return NextResponse.json({ error: "id and status required" }, { status: 400 });
  }

  const newsletter = await prisma.newsletter.update({
    where: { id },
    data: { status },
  });

  return NextResponse.json({ newsletter });
}

export async function DELETE(request: Request) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  await prisma.newsletter.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
