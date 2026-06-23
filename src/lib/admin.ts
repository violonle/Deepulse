import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/admin-session";

export async function getAdminSession() {
  const cookieStore = await cookies();
  return verifyAdminSessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}

export async function requireAdminApi() {
  const adminSession = await getAdminSession();

  if (!adminSession) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Admin login required" } },
      { status: 401 }
    );
  }

  return null;
}
