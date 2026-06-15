import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

/**
 * 获取当前登录用户的管理员信息
 * 管理员只能通过数据库预先设置，不能自行注册
 */
export async function getAdminUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // 仅从数据库查询已预先设置的管理员，不自动创建
  const existingAdmin = await prisma.adminUser.findUnique({
    where: { userId: user.id },
    include: { user: true },
  });

  return existingAdmin;
}

export async function getCurrentUserForAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function requireAdminApi() {
  const adminUser = await getAdminUser();

  if (!adminUser) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Admin access required" } },
      { status: 403 }
    );
  }

  return null;
}
