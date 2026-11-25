"use client";

import { useSession } from "next-auth/react";
import type { ReactNode } from "react";
import { AppShell, type NavItem } from "@/components/layout/AppShell";
import { BarChart, BookOpen, CreditCard, Target } from "@/components/ui/icons";
import { CalendarDays, GraduationCap, Layers, Settings, Users } from "@/components/ui/icons-extra";
import { hasRole, rolesOf, ROLES, staffAreaLabel, staffHomeFor, type Role } from "@/lib/roles";

/** Each item lists the roles that see it. Super admins see everything. */
const STAFF_NAV: (NavItem & { roles: Role[] })[] = [
  { href: "/admin", label: "Overview", icon: BarChart, exact: true, roles: [ROLES.ADMIN] },
  { href: "/admin/programmes", label: "Programmes", icon: GraduationCap, roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { href: "/admin/cohorts", label: "Cohorts", icon: CalendarDays, roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { href: "/admin/courses", label: "Courses", icon: BookOpen, roles: [ROLES.ADMIN, ROLES.COORDINATOR, ROLES.INSTRUCTOR] },
  { href: "/admin/skills", label: "Skills", icon: Target, roles: [ROLES.ADMIN] },
  { href: "/admin/levels", label: "Difficulty", icon: Layers, roles: [ROLES.ADMIN] },
  { href: "/admin/users", label: "People", icon: Users, roles: [ROLES.ADMIN] },
  { href: "/admin/payments", label: "Payments", icon: CreditCard, roles: [ROLES.ADMIN] },
  { href: "/admin/settings", label: "Settings", icon: Settings, roles: [ROLES.ADMIN] },
];

export default function StaffLayout({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const roles = rolesOf(session);

  const nav: NavItem[] = STAFF_NAV.filter((item) => hasRole(roles, ...item.roles)).map(({ roles: _roles, ...item }) => item);

  return (
    <AppShell nav={nav} homeHref={staffHomeFor(roles)} areaLabel={roles.length ? staffAreaLabel(roles) : undefined}>
      {children}
    </AppShell>
  );
}
