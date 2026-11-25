"use client";

import type { ReactNode } from "react";
import { AppShell, type NavItem } from "@/components/layout/AppShell";
import { BarChart, BookOpen, CreditCard, LayoutGrid, Target } from "@/components/ui/icons";

const nav: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutGrid, exact: true },
  { href: "/admin/courses", label: "Courses", icon: BookOpen, matches: ["/admin/lessons"] },
  { href: "/admin/skills", label: "Skills", icon: Target },
  { href: "/admin/levels", label: "Levels", icon: BarChart },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell nav={nav} homeHref="/admin" areaLabel="Admin">
      {children}
    </AppShell>
  );
}
