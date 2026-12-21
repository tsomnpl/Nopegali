import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPrefixes = ["/admin", "/cuisine", "/salle", "/compte"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const needsAuth = protectedPrefixes.some((prefix) => pathname.startsWith(prefix));
  if (!needsAuth) return NextResponse.next();
  const session = request.cookies.get("nopegali_session")?.value;
  if (!session) {
    const login = pathname.startsWith("/compte") ? "/connexion" : "/equipe/connexion";
    return NextResponse.redirect(new URL(login, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/cuisine/:path*", "/salle/:path*", "/compte/:path*"],
};
