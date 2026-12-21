import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isClerkConfigured } from "@/lib/clerk";

const protectedPrefixes = ["/admin", "/cuisine", "/salle", "/compte"];

function needsAuth(pathname: string) {
  return protectedPrefixes.some((prefix) => pathname.startsWith(prefix));
}

function loginUrl(request: NextRequest) {
  const login = request.nextUrl.pathname.startsWith("/compte") ? "/connexion" : "/equipe/connexion";
  return NextResponse.redirect(new URL(login, request.url));
}

function guardRequest(request: NextRequest, clerkSignedIn: boolean) {
  const { pathname } = request.nextUrl;
  if (!needsAuth(pathname)) return NextResponse.next();
  const cookieSession = request.cookies.get("nopegali_session")?.value;
  if (!clerkSignedIn && !cookieSession) {
    return loginUrl(request);
  }
  return NextResponse.next();
}

const clerkHandler = clerkMiddleware(async (auth, request) => {
  const { userId } = await auth();
  return guardRequest(request, Boolean(userId));
});

export default function proxy(request: NextRequest, event: unknown) {
  if (!isClerkConfigured()) {
    return guardRequest(request, false);
  }
  return clerkHandler(request, event as never);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
