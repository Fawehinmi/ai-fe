"use client";

import { useSession } from "next-auth/react";
import type { ReactNode } from "react";
import { AppShell, type NavItem } from "@/components/layout/AppShell";
import { BarChart, BookOpen, CreditCard, Target } from "@/components/ui/icons";
import {
  CalendarDays,
  ClipboardCheck,
  Flag,
  Gauge,
  Award,
  Globe,
  GraduationCap,
  Inbox,
  Layers,
  ListChecks,
  Megaphone,
  MessageSquare,
  PenCheck,
  Presentation,
  Settings,
  Stairs,
  UserCheck,
  Users,
} from "@/components/ui/icons-extra";
import { hasRole, rolesOf, ROLES, staffAreaLabel, staffHomeFor, type Role } from "@/lib/roles";

const STAFF_NAV: (NavItem & { roles: Role[] })[] = [
  { href: "/admin", label: "Overview", icon: BarChart, exact: true, roles: [ROLES.ADMIN] },
  { href: "/admin/teaching", label: "Teaching", icon: Gauge, roles: [ROLES.ADMIN, ROLES.COORDINATOR, ROLES.INSTRUCTOR] },
  { href: "/admin/applications", label: "Applications", icon: ClipboardCheck, roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { href: "/admin/learners", label: "Learners", icon: UserCheck, roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { href: "/admin/progression", label: "Progression", icon: Stairs, roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { href: "/admin/certificates", label: "Certificates", icon: Award, roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { href: "/admin/programmes", label: "Programmes", icon: GraduationCap, roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { href: "/admin/cohorts", label: "Cohorts", icon: CalendarDays, roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { href: "/admin/classes", label: "Classes", icon: Presentation, roles: [ROLES.ADMIN, ROLES.COORDINATOR, ROLES.INSTRUCTOR] },
  { href: "/admin/courses", label: "Courses", icon: BookOpen, roles: [ROLES.ADMIN, ROLES.COORDINATOR, ROLES.INSTRUCTOR] },
  { href: "/admin/assessments", label: "Assessments", icon: ListChecks, roles: [ROLES.ADMIN, ROLES.COORDINATOR, ROLES.INSTRUCTOR] },
  { href: "/admin/marking", label: "Marking", icon: PenCheck, roles: [ROLES.ADMIN, ROLES.COORDINATOR, ROLES.INSTRUCTOR] },
  { href: "/admin/discussions", label: "Discussions", icon: MessageSquare, roles: [ROLES.ADMIN, ROLES.COORDINATOR, ROLES.INSTRUCTOR] },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone, roles: [ROLES.ADMIN, ROLES.COORDINATOR, ROLES.INSTRUCTOR] },
  { href: "/admin/reports", label: "Reports", icon: Flag, roles: [ROLES.ADMIN, ROLES.COORDINATOR, ROLES.INSTRUCTOR] },
  { href: "/admin/skills", label: "Skills", icon: Target, roles: [ROLES.ADMIN] },
  { href: "/admin/levels", label: "Difficulty", icon: Layers, roles: [ROLES.ADMIN] },
  { href: "/admin/users", label: "People", icon: Users, roles: [ROLES.ADMIN] },
  { href: "/admin/payments", label: "Payments", icon: CreditCard, roles: [ROLES.ADMIN] },
  { href: "/admin/website", label: "Website", icon: Globe, roles: [ROLES.ADMIN] },
  { href: "/admin/settings", label: "Settings", icon: Settings, roles: [ROLES.ADMIN] },
];

/** The staff area layout. Also used around the course preview, so staff never see the learner menu. */
export function StaffShell({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const roles = rolesOf(session);
  const nav: NavItem[] = STAFF_NAV.filter((item) => hasRole(roles, ...item.roles)).map(({ roles: _roles, ...item }) => item);
  return (
    <AppShell nav={nav} homeHref={staffHomeFor(roles)} areaLabel={roles.length ? staffAreaLabel(roles) : undefined} fullBleedPaths={["/learn/"]}>
      {children}
    </AppShell>
  );
}
