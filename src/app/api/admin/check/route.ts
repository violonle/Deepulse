import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin";

export async function GET() {
  const adminUser = await getAdminUser();

  if (!adminUser) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Admin access required" } },
      { status: 403 }
    );
  }

  return NextResponse.json({
    success: true,
    email: adminUser.user.email,
    role: adminUser.role,
  });
}
