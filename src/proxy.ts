import { NextResponse, type NextRequest } from "next/server";

/**
 * Optymistyczna ochrona /admin/** i /api/admin/** — sama obecność cookie.
 * Właściwa weryfikacja sesji (baza) odbywa się w layoutach, stronach
 * i każdej akcji serwerowej (defense in depth).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = request.cookies.has("barney_admin");

  if (pathname.startsWith("/api/admin")) {
    if (!hasSessionCookie) {
      return NextResponse.json({ error: "Brak autoryzacji." }, { status: 401 });
    }
    return NextResponse.next();
  }

  const isLoginPage = pathname === "/admin/login";
  if (!hasSessionCookie && !isLoginPage) {
    const loginUrl = new URL("/admin/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
