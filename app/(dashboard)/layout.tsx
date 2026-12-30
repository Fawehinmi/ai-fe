import type { ReactNode } from "react";
import { auth } from "@/auth";
import { LearnerShell } from "@/components/layout/LearnerShell";
import { StaffShell } from "@/components/layout/StaffShell";
import { isStaff, rolesOf } from "@/lib/roles";

/** Learners get the learner menu. Staff only come here to preview a course or read an announcement. */
export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const staff = isStaff(rolesOf(await auth()));
  return staff ? <StaffShell>{children}</StaffShell> : <LearnerShell>{children}</LearnerShell>;
}
