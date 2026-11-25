# AI-BBI - staff discussions: Discussions page in the staff menu, threads inside the staff area
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root "app")) -or -not (Test-Path -LiteralPath (Join-Path $root "package.json"))) { throw "Run this from your FRONTEND project root (the folder with the app folder and package.json)." }
if (-not (Test-Path -LiteralPath (Join-Path $root "lib/api/discussions.ts"))) { throw "Run phase5-frontend-3 first." }
$utf8 = New-Object System.Text.UTF8Encoding $false
function Write-ProjectFile([string]$RelativePath, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($full)) | Out-Null
  [System.IO.File]::WriteAllText($full, ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  wrote $RelativePath"
}
function Update-ProjectFile([string]$RelativePath, [string]$Find, [string]$Replace) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  $text = [System.IO.File]::ReadAllText($full) -replace "`r`n", "`n"
  $Find = $Find -replace "`r`n", "`n"
  $Replace = $Replace -replace "`r`n", "`n"
  if ($text.Contains($Replace)) { Write-Host "  $RelativePath already updated"; return }
  if (-not $text.Contains($Find)) { throw "Could not update $RelativePath because the expected text was not found. Paste this message to Claude." }
  [System.IO.File]::WriteAllText($full, $text.Replace($Find, $Replace), $utf8)
  Write-Host "  updated $RelativePath"
}
function Add-ToProjectFile([string]$RelativePath, [string]$Marker, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  $text = [System.IO.File]::ReadAllText($full) -replace "`r`n", "`n"
  if ($text.Contains($Marker)) { Write-Host "  $RelativePath already has $Marker"; return }
  [System.IO.File]::WriteAllText($full, $text.TrimEnd() + "`n`n" + ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  extended $RelativePath"
}
Write-Host "Staff discussions (frontend)"

Add-ToProjectFile "lib/api/discussions.ts" "listStaffThreads" @'
// ---------------------------------------------------------------- Staff

export interface StaffThreadItem {
  _id: string;
  space: DiscussionSpace;
  spaceLabel: string;
  courseId?: string | null;
  cohortId?: string | null;
  kind: ThreadKind;
  title: string;
  excerpt: string;
  author: string;
  staffLabel: string | null;
  replyCount: number;
  answered: boolean;
  staffReplied: boolean;
  pinned: boolean;
  locked: boolean;
  hidden: boolean;
  createdAt: string;
  lastActivityAt: string;
}

export interface StaffThreadList {
  items: StaffThreadItem[];
  total: number;
  unansweredCount: number;
  page: number;
  pageSize: number;
}

export function listStaffThreads(params: { courseId?: string; cohortId?: string; filter?: "unanswered" | "all"; page?: number }): Promise<StaffThreadList> {
  return request<StaffThreadList>(`/api/admin/discussions${qs(params)}`, undefined, "Discussions couldn't be loaded.");
}

export function getStaffDiscussionSpaces(): Promise<{ courses: { _id: string; title: string }[]; cohorts: { _id: string; name: string }[] }> {
  return request(`/api/admin/discussions/spaces`, undefined, "Your courses and cohorts couldn't be loaded.");
}
'@

Write-ProjectFile "app/admin/discussions/page.tsx" @'
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge, Button, Card, Chip, EmptyState, ErrorState, PageHeader, PageLoader } from "@/components/ui";
import { MessageSquare } from "@/components/ui/icons-extra";
import { SelectInput } from "@/components/ui/SelectInput";
import { getStaffDiscussionSpaces, listStaffThreads, type StaffThreadList } from "@/lib/api/discussions";
import { relativeTime } from "@/lib/api/notifications";

type Filter = "unanswered" | "all";

export default function StaffDiscussionsPage() {
  const [filter, setFilter] = useState<Filter>("unanswered");
  const [space, setSpace] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<StaffThreadList | null>(null);
  const [spaces, setSpaces] = useState<{ courses: { _id: string; title: string }[]; cohorts: { _id: string; name: string }[] }>({ courses: [], cohorts: [] });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getStaffDiscussionSpaces()
      .then(setSpaces)
      .catch(() => undefined);
  }, []);

  const load = useCallback(async () => {
    const [kind, id] = space.split(":");
    try {
      setData(
        await listStaffThreads({
          filter,
          page,
          courseId: kind === "course" ? id : undefined,
          cohortId: kind === "cohort" ? id : undefined,
        })
      );
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [filter, space, page]);

  useEffect(() => {
    load();
  }, [load]);

  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <PageHeader title="Discussions" description="Threads in the courses and cohorts you look after. Unanswered questions come first, oldest at the top." />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2">
          <Chip
            selected={filter === "unanswered"}
            count={data?.unansweredCount}
            onClick={() => {
              setFilter("unanswered");
              setPage(1);
            }}
          >
            Unanswered questions
          </Chip>
          <Chip
            selected={filter === "all"}
            onClick={() => {
              setFilter("all");
              setPage(1);
            }}
          >
            All threads
          </Chip>
        </div>
        <div className="sm:ml-auto sm:w-72">
          <SelectInput
            aria-label="Course or cohort"
            value={space}
            onChange={(event) => {
              setSpace(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All your courses and cohorts</option>
            {spaces.courses.length > 0 && (
              <optgroup label="Courses">
                {spaces.courses.map((course) => (
                  <option key={course._id} value={`course:${course._id}`}>
                    {course.title}
                  </option>
                ))}
              </optgroup>
            )}
            {spaces.cohorts.length > 0 && (
              <optgroup label="Cohorts">
                {spaces.cohorts.map((cohort) => (
                  <option key={cohort._id} value={`cohort:${cohort._id}`}>
                    {cohort.name} cohort
                  </option>
                ))}
              </optgroup>
            )}
          </SelectInput>
        </div>
      </div>

      {failed ? (
        <Card>
          <ErrorState title="Discussions didn't load" onRetry={load} />
        </Card>
      ) : !data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<MessageSquare className="size-5" />}
            title={filter === "unanswered" ? "Every question has an answer" : "No threads yet"}
            description={filter === "unanswered" ? "New questions from learners will appear here, and in your notifications." : "Threads appear here when learners start them."}
          />
        </Card>
      ) : (
        <>
          <ul className="divide-y divide-border rounded-md border border-border bg-surface">
            {data.items.map((thread) => (
              <li key={thread._id}>
                <Link href={`/admin/discussions/${thread._id}`} className="block px-4 py-3.5 transition-colors hover:bg-muted">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-xs text-muted-foreground">{thread.spaceLabel}</span>
                    {thread.kind === "question" ? (
                      thread.answered ? (
                        <Badge tone="success" dot>
                          Answered
                        </Badge>
                      ) : (
                        <Badge>Question</Badge>
                      )
                    ) : (
                      <Badge>Discussion</Badge>
                    )}
                    {thread.kind === "question" && !thread.answered && !thread.staffReplied && <Badge tone="warning">No staff reply yet</Badge>}
                    {thread.pinned && <Badge tone="primary">Pinned</Badge>}
                    {thread.locked && <Badge>Locked</Badge>}
                    {thread.hidden && <Badge tone="danger">Hidden</Badge>}
                  </span>
                  <span className="mt-1.5 block font-medium text-foreground">{thread.title}</span>
                  <span className="mt-0.5 line-clamp-2 block text-sm text-muted-foreground">{thread.excerpt}</span>
                  <span className="mt-1.5 block text-xs text-muted-foreground">
                    {thread.author}
                    {thread.staffLabel ? ` (${thread.staffLabel})` : ""}, asked {relativeTime(thread.createdAt)}, {thread.replyCount} repl
                    {thread.replyCount === 1 ? "y" : "ies"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {lastPage > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Page {page} of {lastPage}
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  Previous
                </Button>
                <Button size="sm" variant="secondary" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
'@

# The thread page, inside the staff area
Write-ProjectFile "app/admin/discussions/[threadId]/page.tsx" @'
export { default } from "@/app/(dashboard)/discussions/[threadId]/page";
'@

# The thread page goes back to the right list in each area
Update-ProjectFile "app/(dashboard)/discussions/[threadId]/page.tsx" `
  'import { useParams, useRouter, useSearchParams } from "next/navigation";' `
  'import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";'
Update-ProjectFile "app/(dashboard)/discussions/[threadId]/page.tsx" `
  '  const hubHref = courseId ? `/discussions?courseId=${courseId}` : null;' `
  "  const pathname = usePathname();`n  const hubHref = pathname.startsWith(`"/admin`") ? `"/admin/discussions`" : courseId ? ``/discussions?courseId=`${courseId}`` : null;"

# Staff menu gets Discussions
Write-ProjectFile "app/admin/layout.tsx" @'
"use client";

import { useSession } from "next-auth/react";
import type { ReactNode } from "react";
import { AppShell, type NavItem } from "@/components/layout/AppShell";
import { BarChart, BookOpen, CreditCard, Target } from "@/components/ui/icons";
import {
  CalendarDays,
  ClipboardCheck,
  Flag,
  GraduationCap,
  Layers,
  ListChecks,
  Megaphone,
  MessageSquare,
  PenCheck,
  Presentation,
  Settings,
  UserCheck,
  Users,
} from "@/components/ui/icons-extra";
import { hasRole, rolesOf, ROLES, staffAreaLabel, staffHomeFor, type Role } from "@/lib/roles";

/** Each item lists the roles that see it. Super admins see everything. */
const STAFF_NAV: (NavItem & { roles: Role[] })[] = [
  { href: "/admin", label: "Overview", icon: BarChart, exact: true, roles: [ROLES.ADMIN] },
  { href: "/admin/applications", label: "Applications", icon: ClipboardCheck, roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { href: "/admin/learners", label: "Learners", icon: UserCheck, roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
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
'@

Write-Host ""
Write-Host "Done. The dev server picks up the changes automatically."