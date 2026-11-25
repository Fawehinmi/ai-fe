/** Where each kind of user lands after signing in. */
export function homePathFor(user?: { role?: string | null; onboardingCompleted?: boolean | null } | null): string {
  if (user?.role === "ADMIN") return "/admin";
  if (user?.onboardingCompleted === false) return "/onboarding";
  return "/dashboard";
}

/** Only same-site paths are allowed as a post sign-in destination. */
export function safeCallbackUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  if (value.startsWith("/signin") || value.startsWith("/signup") || value.startsWith("/api")) return null;
  return value;
}
