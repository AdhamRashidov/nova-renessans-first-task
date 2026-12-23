import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifyToken } from "@/features/auth/session";
import { PATHS } from "@/routes/paths";

/** Optimistic route guard. The (main) layout verifies the session again on the server. */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const user = await verifyToken(request.cookies.get(SESSION_COOKIE)?.value);
  const isLogin = pathname === PATHS.LOGIN;

  if (!user && !isLogin) {
    const url = new URL(PATHS.LOGIN, request.url);
    if (pathname !== "/") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (user && (isLogin || pathname === "/")) {
    return NextResponse.redirect(new URL(PATHS.DASHBOARD, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
