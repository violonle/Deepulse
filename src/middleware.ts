import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  const { nextUrl, cookies } = request;

  // 先更新会话
  const response = await updateSession(request);

  const isAdminPage = nextUrl.pathname === "/admin" || nextUrl.pathname.startsWith("/admin/");
  const isLoginPage = nextUrl.pathname === "/admin-login";

  // 登录页不做任何重定向，让前端处理
  if (isLoginPage) {
    return response;
  }

  // 管理后台页面需要登录（暂时禁用严格检查）
  if (isAdminPage) {
    // 创建 Supabase 客户端检查是否已登录
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => {
              cookies.set(name, value);
            });
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      const loginUrl = new URL("/admin-login", nextUrl.origin);
      loginUrl.searchParams.set("redirect", nextUrl.pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
