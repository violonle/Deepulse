import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";

export async function POST() {
  try {
    const adminSession = await getAdminSession();

    if (!adminSession) {
      return NextResponse.json({ error: "Admin login required" }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      username: adminSession.username,
      role: adminSession.role,
    });
  } catch (error) {
    console.error("Verify admin error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
