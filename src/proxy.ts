import { unsealData } from "iron-session";
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, getSessionOptions, type SessionData } from "@/lib/session-config";

/** 不用登入就能看的頁面 */
const PUBLIC_PAGES = ["/", "/login", "/signup"];
/** 只給沒登入的人看的頁面（已登入就直接進練習） */
const GUEST_ONLY = ["/login", "/signup"];
const APP_HOME = "/practice";

/**
 * 頁面層級的登入檢查：沒登入就導到 /login（登入後回到原本的頁面）。
 *
 * 這裡只負責「頁面導向」，不是唯一的防線：
 * /api 不經過這裡（見 matcher），每支 API 都會自己用 requireUser() 檢查登入，
 * 並用 userId 過濾資料，確保每個人只拿得到自己的紀錄。
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  let loggedIn = false;
  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  if (cookie) {
    try {
      const { password, ttl } = getSessionOptions();
      const data = await unsealData<SessionData>(cookie, { password, ttl });
      loggedIn = Boolean(data.userId);
    } catch {
      loggedIn = false; // cookie 被竄改或過期
    }
  }

  if (!loggedIn && !PUBLIC_PAGES.includes(pathname)) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (loggedIn && GUEST_ONLY.includes(pathname)) {
    return NextResponse.redirect(new URL(APP_HOME, request.url));
  }
  return NextResponse.next();
}

export const config = {
  // 排除 API、Next 內部檔案、有副檔名的靜態檔
  matcher: ["/((?!api/|_next/|favicon\\.ico|.*\\.[^/]+$).*)"],
};
