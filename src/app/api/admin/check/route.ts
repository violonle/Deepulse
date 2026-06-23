import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";

export async function GET() {
  const adminSession = await getAdminSession();

  if (!adminSession) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Admin login required" } },
      { status: 401 }
    );
  }

  return NextResponse.json({
    success: true,
    username: adminSession.username,
    role: adminSession.role,
  });
}
