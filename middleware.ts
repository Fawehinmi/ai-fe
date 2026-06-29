import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isAdminRoute = req.nextUrl.pathname.startsWith("/admin");

  // Protect admin routes
  if (isAdminRoute) {
    if (!req.auth) {
      // Not authenticated, redirect to sign in
      return NextResponse.redirect(new URL("/signin", req.nextUrl));
    }

    // Check if the user has the ADMIN role
    if (req.auth.role !== "ADMIN") {
      // Authenticated but not an admin, redirect to sign in page
      return NextResponse.redirect(new URL("/signin", req.nextUrl));
    }
  }

  // Redirect admins attempting to visit the home page to the admin dashboard
  if (req.nextUrl.pathname === "/") {
    if (req.auth?.role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin/levels", req.nextUrl));
    }
  }
});

export const config = {
  // Match all request paths except for the ones starting with:
  // - api (API routes)
  // - _next/static (static files)
  // - _next/image (image optimization files)
  // - favicon.ico (favicon file)
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
