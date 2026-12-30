import { isStaff, rolesOf, staffHomeFor } from "@/lib/roles";

interface SessionLike {
  roles?: string[] | null;
  role?: string | null;
  onboardingCompleted?: boolean;
}

/** Where someone goes after signing in */
export function homePathFor(session: SessionLike | null | undefined): string {
  const roles = rolesOf(session);
  if (isStaff(roles)) return staffHomeFor(roles);
  if (session?.onboardingCompleted === false) return "/onboarding";
  return "/dashboard";
}

/**
 * Where a staff member goes instead of a learner page, or null when they can open it.
 * Staff keep the course and lesson preview and single announcements.
 */
export function staffPathFor(pathname: string, roles: readonly string[]): string | null {
  const [area, id] = pathname.split("/").filter(Boolean);
  if (area === "admin" || area === "welcome") return null;
  if (id && ["courses", "learn", "announcements"].includes(area)) return null;
  if (id && ["activities", "discussions"].includes(area)) return `/admin/${area}/${id}`;
  if (["courses", "discussions", "announcements", "notifications"].includes(area)) return `/admin/${area}`;
  return staffHomeFor(roles);
}

/** Only allows our own pages as a return address, never the sign-in pages or the API. */
export function safeCallbackUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  const path = value.split(/[?#]/)[0];
  if (["/signin", "/signup", "/api"].some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) return null;
  return value;
}
