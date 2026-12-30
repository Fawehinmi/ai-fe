import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { hasRole, isStaff, rolesOf, ROLES, staffHomeFor, type Role } from "@/lib/roles";
import { homePathFor, staffPathFor } from "@/lib/routes";

const PROTECTED = [
  "/dashboard",
  "/courses",
  "/learn",
  "/activities",
  "/grades",
  "/certificates",
  "/notifications",
  "/announcements",
  "/discussions",
  "/payments",
  "/profile",
  "/onboarding",
  "/welcome",
  "/admin",
  "/my-programmes",
  "/schedule",
  "/apply",
  "/applications",
  "/programme-payment",
  "/admission-letter",
];
const AUTH_PAGES = ["/signin", "/signup"];

/** Who can open which part of the staff area. The first matching prefix wins. */
const STAFF_RULES: { prefix: string; roles: Role[] }[] = [
  { prefix: "/admin/users", roles: [ROLES.ADMIN] },
  { prefix: "/admin/settings", roles: [ROLES.ADMIN] },
  { prefix: "/admin/payments", roles: [ROLES.ADMIN] },
  { prefix: "/admin/levels", roles: [ROLES.ADMIN] },
  { prefix: "/admin/skills", roles: [ROLES.ADMIN] },
  { prefix: "/admin/programmes", roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { prefix: "/admin/cohorts", roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { prefix: "/admin/applications", roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { prefix: "/admin/learners", roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { prefix: "/admin", roles: [ROLES.ADMIN, ROLES.COORDINATOR, ROLES.INSTRUCTOR] },
];

function under(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const session = req.auth;

  if (AUTH_PAGES.some((page) => under(pathname, page))) {
    return session ? NextResponse.redirect(new URL(homePathFor(session), req.nextUrl)) : NextResponse.next();
  }

  if (!PROTECTED.some((prefix) => under(pathname, prefix))) return NextResponse.next();

  if (!session) {
    const url = new URL("/signin", req.nextUrl);
    url.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(url);
  }

  const roles = rolesOf(session);
  if (isStaff(roles)) {
    const staffPath = staffPathFor(pathname, roles);
    if (staffPath) return NextResponse.redirect(new URL(staffPath, req.nextUrl));
  }

  if (under(pathname, "/admin")) {
    if (!isStaff(roles)) return NextResponse.redirect(new URL(homePathFor(session), req.nextUrl));
    if (pathname === "/admin" && !hasRole(roles, ROLES.ADMIN)) {
      return NextResponse.redirect(new URL(staffHomeFor(roles), req.nextUrl));
    }
    const rule = STAFF_RULES.find((entry) => under(pathname, entry.prefix));
    if (rule && !hasRole(roles, ...rule.roles)) {
      return NextResponse.redirect(new URL(staffHomeFor(roles), req.nextUrl));
    }
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)"],
};
