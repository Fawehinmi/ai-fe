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

/** Only allows our own pages as a return address, never the sign-in pages or the API. */
export function safeCallbackUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  const path = value.split(/[?#]/)[0];
  if (["/signin", "/signup", "/api"].some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) return null;
  return value;
}
