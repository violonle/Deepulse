import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { userId } = await request.json();

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    // 从本地数据库查询管理员
    const adminUser = await prisma.adminUser.findUnique({
      where: { userId },
    });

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
