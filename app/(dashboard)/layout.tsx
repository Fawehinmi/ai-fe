"use client";

import { CalendarDays, GraduationCap, ListChecks, Award } from "@/components/ui/icons-extra";
import type { ReactNode } from "react";
import { AppShell, type NavItem } from "@/components/layout/AppShell";
import StreakBadge from "@/components/StreakBadge";
import { StreakProvider } from "@/components/StreakContext";
import StreakModal from "@/components/StreakModal";
import { BookOpen, CreditCard, LayoutGrid, UserIcon } from "@/components/ui/icons";

const nav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid, exact: true },
  { href: "/courses", label: "Courses", icon: BookOpen, matches: ["/learn"] },
  { href: "/my-programmes", label: "Programmes", icon: GraduationCap },
  { href: "/schedule", label: "Schedule", icon: CalendarDays },
  { href: "/grades", label: "Grades", icon: ListChecks },
  { href: "/certificates", label: "Certificates", icon: Award },
  { href: "/payments", label: "Payments", icon: CreditCard },
  { href: "/profile", label: "Profile", icon: UserIcon },
];

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <StreakProvider>
      <AppShell nav={nav} homeHref="/dashboard" accountHref="/profile" topbarExtra={<StreakBadge />} fullBleedPaths={["/learn/"]}>
        {children}
      </AppShell>
      <StreakModal />
    </StreakProvider>
  );
}
