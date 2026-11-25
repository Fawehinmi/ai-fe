import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { homePathFor } from "@/lib/routes";

const SIGNED_IN_ONLY = ["/dashboard", "/courses", "/learn", "/payments", "/profile", "/onboarding", "/welcome"];
const AUTH_PAGES = ["/signin", "/signup"];

function startsWithAny(pathname: string, prefixes: string[]) {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const session = req.auth;
  const isAdminRoute = startsWithAny(pathname, ["/admin"]);

  // Signed out: protected pages send you to sign in, then back to where you were.
  if (!session) {
    if (isAdminRoute || startsWithAny(pathname, SIGNED_IN_ONLY)) {
      const signInUrl = new URL("/signin", req.nextUrl);
      signInUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
      return NextResponse.redirect(signInUrl);
    }
    return NextResponse.next();
  }

  // Signed in: skip the sign-in pages.
  if (startsWithAny(pathname, AUTH_PAGES)) {
    return NextResponse.redirect(new URL(homePathFor(session), req.nextUrl));
  }

  // Admin area is for admins only.
  if (isAdminRoute && session.role !== "ADMIN") {
    return NextResponse.redirect(new URL(homePathFor(session), req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  // Everything except API routes, Next.js internals and static files.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
