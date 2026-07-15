import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;
  const { id } = await params;
  await prisma.dailyDigest.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
