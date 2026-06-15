import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin";

export async function POST() {
  try {
    const adminUser = await getAdminUser();

    if (!adminUser) {
      return NextResponse.json({ error: "Not an administrator" }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      role: adminUser.role,
    });
  } catch (error) {
    console.error("Verify admin error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
