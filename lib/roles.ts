export const ROLES = {
  STUDENT: "STUDENT",
  INSTRUCTOR: "INSTRUCTOR",
  COORDINATOR: "COORDINATOR",
  ADMIN: "ADMIN",
  SUPER_ADMIN: "SUPER_ADMIN",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/** Highest first */
export const ROLE_ORDER: Role[] = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.COORDINATOR, ROLES.INSTRUCTOR, ROLES.STUDENT];

export const ROLE_LABELS: Record<Role, string> = {
  STUDENT: "Learner",
  INSTRUCTOR: "Instructor",
  COORDINATOR: "Coordinator",
  ADMIN: "Admin",
  SUPER_ADMIN: "Super admin",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  STUDENT: "Takes courses and programmes.",
  INSTRUCTOR: "Builds and teaches the courses they are assigned to.",
  COORDINATOR: "Runs programmes and cohorts and assigns instructors.",
  ADMIN: "Manages the whole platform.",
  SUPER_ADMIN: "Full control, including managing other admins.",
};

const VALID = new Set<string>(Object.values(ROLES));

/** The roles in a session or user record. Falls back to the older single role. Staff are never learners too. */
export function rolesOf(source?: { roles?: string[] | null; role?: string | null } | null): Role[] {
  const list = (source?.roles ?? []).filter((role): role is Role => VALID.has(role));
  if (list.length) return isStaff(list) ? list.filter((role) => role !== ROLES.STUDENT) : list;
  if (source?.role && VALID.has(source.role)) return [source.role as Role];
  return [];
}

export function sortRoles(roles: readonly Role[]): Role[] {
  return [...roles].sort((a, b) => ROLE_ORDER.indexOf(a) - ROLE_ORDER.indexOf(b));
}

/** True if any wanted role is present. A super admin has every role. */
export function hasRole(roles: readonly string[], ...wanted: Role[]): boolean {
  if (roles.includes(ROLES.SUPER_ADMIN)) return true;
  return wanted.some((role) => roles.includes(role));
}

export function isStaff(roles: readonly string[]): boolean {
  return hasRole(roles, ROLES.INSTRUCTOR, ROLES.COORDINATOR, ROLES.ADMIN);
}

/** Where a staff member lands in the staff area */
export function staffHomeFor(roles: readonly string[]): string {
  if (hasRole(roles, ROLES.ADMIN)) return "/admin";
  if (roles.includes(ROLES.COORDINATOR)) return "/admin/programmes";
  return "/admin/courses";
}

export function staffAreaLabel(roles: readonly string[]): string {
  if (roles.includes(ROLES.SUPER_ADMIN)) return "Super admin";
  if (roles.includes(ROLES.ADMIN)) return "Admin";
  if (roles.includes(ROLES.COORDINATOR)) return "Coordinator";
  return "Instructor";
}
