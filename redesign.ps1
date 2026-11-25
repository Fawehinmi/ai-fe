# AI-BBI - Phase 7 frontend: learner home, teaching dashboard, founder dashboard
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root "app")) -or -not (Test-Path -LiteralPath (Join-Path $root "package.json"))) { throw "Run this from your FRONTEND project root (the folder with the app folder and package.json)." }
if (-not (Test-Path -LiteralPath (Join-Path $root "lib/api/certificates.ts"))) { throw "Run phase6-frontend first." }
$utf8 = New-Object System.Text.UTF8Encoding $false
function Write-ProjectFile([string]$RelativePath, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($full)) | Out-Null
  [System.IO.File]::WriteAllText($full, ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  wrote $RelativePath"
}
function Add-ToProjectFile([string]$RelativePath, [string]$Marker, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  $text = [System.IO.File]::ReadAllText($full) -replace "`r`n", "`n"
  if ($text.Contains($Marker)) { Write-Host "  $RelativePath already has $Marker"; return }
  [System.IO.File]::WriteAllText($full, $text.TrimEnd() + "`n`n" + ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  extended $RelativePath"
}
function Try-Update([string]$RelativePath, [string]$Find, [string]$Replace, [string]$Note) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  $text = [System.IO.File]::ReadAllText($full) -replace "`r`n", "`n"
  $Find = $Find -replace "`r`n", "`n"; $Replace = $Replace -replace "`r`n", "`n"
  if ($text.Contains($Replace)) { Write-Host "  $RelativePath already updated"; return }
  if (-not $text.Contains($Find)) { Write-Host "  NOTE: $Note" -ForegroundColor Yellow; return }
  [System.IO.File]::WriteAllText($full, $text.Replace($Find, $Replace), $utf8)
  Write-Host "  updated $RelativePath"
}
function Backup([string]$RelativePath, [string]$Name) {
  $full = Join-Path $root $RelativePath
  $target = Join-Path $root "backups/$Name"
  if ((Test-Path -LiteralPath $full) -and -not (Test-Path -LiteralPath $target)) {
    [System.IO.Directory]::CreateDirectory((Join-Path $root "backups")) | Out-Null
    Copy-Item -LiteralPath $full -Destination $target
    Write-Host "  saved the old $RelativePath to backups/$Name"
  }
}
Write-Host "Phase 7 frontend: dashboards"

Add-ToProjectFile "components/ui/icons-extra.tsx" "export const Gauge" @'
export const Gauge = makeIcon(
  <>
    <path d="M4 17a8 8 0 1 1 16 0" />
    <path d="m12 17 4-5" />
  </>,
  "Gauge"
);
'@

Backup "app/(dashboard)/dashboard/page.tsx" "dashboard-page.tsx.txt"
Backup "app/admin/page.tsx" "admin-overview-page.tsx.txt"

Write-ProjectFile "lib/api/dashboards.ts" @'
import type { Announcement } from "./announcements";
import type { MyAttendance, ScheduleItem } from "./class-sessions";
import { request } from "./http";

export interface LearnerHome {
  firstName: string;
  continueLearning: { courseId: string; title: string; progress: number; nextLesson: { _id: string; title: string } | null }[];
  dueSoon: { id: string; source: string; title: string; kind: string; courseId: string; courseTitle: string; dueAt: string }[];
  recentGrades: { activityId: string; title: string; courseTitle: string; percent: number; passed: boolean; at: string }[];
  upcomingClasses: ScheduleItem[];
  attendance: MyAttendance[];
  announcements: Announcement[];
  programmes: { _id: string; title: string; slug: string; track: string; cohortName: string | null; status: string; nextPayment: { amount: number; dueDate: string; number: number; of: number } | null; accessExpiresAt: string | null }[];
  certificates: { title: string; type: string; code: string; number: string; issuedAt: string }[];
  counts: { courses: number; completed: number; certificates: number };
}

export interface TeachingDashboard {
  marking: { waiting: number; oldestHours: number | null; averageTurnaroundHours: number | null };
  discussions: { unanswered: number; openReports: number };
  classes: { _id: string; title: string; startsAt: string; endsAt: string; cohortName: string; attendanceTaken: boolean; started: boolean }[];
  courses: { _id: string; title: string; isPublished: boolean; learners: number; averageProgress: number; averageGrade: number | null; atRisk: number }[];
  atRisk: { userId: string; name: string; studentId: string | null; courses: string[]; reasons: string[] }[];
  hardestQuestions: { activityId: string; activityTitle: string; question: string; correctRate: number; answers: number }[];
}

export interface Overview {
  revenue: { thisMonth: number; lastMonth: number; thisYear: number; paymentsThisMonth: number; months: { month: string; course: number; programme: number }[] };
  owed: { outstanding: number; overdue: number; overdueLearners: number };
  learners: { total: number; newThisMonth: number; activeLast30Days: number; cohortPlaces: number; selfPacedPlaces: number };
  admissions: { awaitingDecision: number; offered: number; enrolled: number; waitlisted: number; rejected: number; expired: number; total: number };
  renewals: { endingWithin30Days: number; paidLast30Days: number; paidAmountLast30Days: number };
  certificates: { total: number; thisMonth: number };
  attention: { newEnquiries: number; markingBacklog: number; openReports: number };
  cohorts: { _id: string; name: string; programme: string; status: string; startDate: string; capacity: number | null; places: number; expected: number; collected: number; attendance: number | null }[];
}

export const getLearnerHome = () => request<LearnerHome>("/api/dashboard/learner", undefined, "Your home page couldn't be loaded.");
export const getTeaching = () => request<TeachingDashboard>("/api/admin/dashboard/teaching", undefined, "The teaching dashboard couldn't be loaded.");
export const getOverview = () => request<Overview>("/api/admin/dashboard/overview", undefined, "The dashboard couldn't be loaded.");
export const getPaymentsReport = (from: string, to: string) =>
  request<{ paidAt: string; reference: string; name: string; email: string; studentId: string; type: string; purpose: string; description: string; amount: number }[]>(
    `/api/admin/dashboard/reports/payments?from=${from}&to=${to}`,
    undefined,
    "The payments report couldn't be loaded."
  );

export const naira = (amount: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
export const whenShort = (iso: string) => new Intl.DateTimeFormat("en-NG", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(iso));
export const dateShort = (iso: string) => new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
'@

Write-ProjectFile "app/api/dashboard/[...path]/route.ts" @'
import { NextResponse, type NextRequest } from "next/server";
import { proxyToBackend, safePath } from "@/lib/backend-proxy";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ path: string[] }> };

async function handler(req: NextRequest, { params }: Context) {
  const joined = safePath((await params).path);
  if (!joined) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return proxyToBackend(req, `/dashboard/${joined}`);
}

export { handler as GET };
'@

Write-ProjectFile "components/dashboards/Section.tsx" @'
import Link from "next/link";
import type { ReactNode } from "react";

export function Section({ title, action, children }: { title: string; action?: { href: string; label: string }; children: ReactNode }) {
  return (
    <section aria-label={title} className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {action && <Link href={action.href} className="text-sm font-medium text-primary hover:underline">{action.label}</Link>}
      </div>
      {children}
    </section>
  );
}

export function Bar({ percent, tone = "primary" }: { percent: number; tone?: "primary" | "success" | "danger" }) {
  const colour = tone === "success" ? "bg-success" : tone === "danger" ? "bg-danger" : "bg-primary";
  return (
    <span aria-hidden="true" className="block h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <span className={`block h-full ${colour}`} style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
    </span>
  );
}
'@

# ---------------------------------------------------------------- Learner home
Write-ProjectFile "app/(dashboard)/dashboard/page.tsx" @'
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, ButtonLink, Card, ErrorState, PageLoader } from "@/components/ui";
import { Bar, Section } from "@/components/dashboards/Section";
import { ACTIVITY_KIND_LABELS, type ActivityKind } from "@/lib/api/activities";
import { dateShort, getLearnerHome, naira, whenShort, type LearnerHome } from "@/lib/api/dashboards";

function greeting(): string {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Africa/Lagos" }).format(new Date()));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

export default function LearnerHomePage() {
  const [home, setHome] = useState<LearnerHome | null>(null);
  const [failed, setFailed] = useState(false);
  const load = () => getLearnerHome().then((data) => { setHome(data); setFailed(false); }).catch(() => setFailed(true));
  useEffect(() => { load(); }, []);

  if (failed) return <Card><ErrorState title="Your home page didn't load" onRetry={load} /></Card>;
  if (!home) return <PageLoader />;

  const isNew = home.counts.courses === 0 && home.programmes.length === 0;
  const nextClass = home.upcomingClasses[0];
  const joinable = nextClass && nextClass.meetingUrl && new Date(nextClass.startsAt).getTime() - Date.now() < 30 * 60 * 1000;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{greeting()}{home.firstName ? `, ${home.firstName}` : ""}</h1>
        {!isNew && (
          <p className="mt-1 text-muted-foreground">
            {home.dueSoon.length ? `${home.dueSoon.length} thing${home.dueSoon.length === 1 ? "" : "s"} due in the next two weeks.` : "Nothing due in the next two weeks."}
          </p>
        )}
      </header>

      {isNew ? (
        <Card>
          <p className="text-lg font-semibold text-foreground">Where would you like to start?</p>
          <p className="mt-1 text-muted-foreground">Try a free course to see how lessons work, or look at the programmes that take you from beginner to building real projects.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href="/short-courses">Browse short courses</ButtonLink>
            <ButtonLink href="/programmes" variant="secondary">See programmes</ButtonLink>
          </div>
        </Card>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-10">
            {home.dueSoon.length > 0 && (
              <Section title="Due soon" action={{ href: "/grades", label: "All grades" }}>
                <ul className="divide-y divide-border rounded-md border border-border bg-surface">
                  {home.dueSoon.map((item) => (
                    <li key={item.id}>
                      <Link href={item.source === "activity" ? `/activities/${item.id}` : `/learn/${item.courseId}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-muted">
                        <span className="min-w-0">
                          <span className="block font-medium text-foreground">{item.title}</span>
                          <span className="block text-xs text-muted-foreground">{ACTIVITY_KIND_LABELS[item.kind as ActivityKind] ?? "Activity"}, {item.courseTitle}</span>
                        </span>
                        <span className="text-sm font-medium text-warning">Due {whenShort(item.dueAt)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {home.continueLearning.length > 0 && (
              <Section title="Continue learning" action={{ href: "/courses", label: "All courses" }}>
                <ul className="divide-y divide-border rounded-md border border-border bg-surface">
                  {home.continueLearning.map((course) => (
                    <li key={course.courseId} className="space-y-2 px-4 py-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="font-medium text-foreground">{course.title}</p>
                        <span className="text-sm tabular-nums text-muted-foreground">{course.progress}%</span>
                      </div>
                      <Bar percent={course.progress} />
                      <Link href={`/learn/${course.courseId}${course.nextLesson ? `?lesson=${course.nextLesson._id}` : ""}`} className="inline-block text-sm font-medium text-primary hover:underline">
                        {course.nextLesson ? `Continue: ${course.nextLesson.title}` : "Review the course"}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {home.recentGrades.length > 0 && (
              <Section title="Recent grades" action={{ href: "/grades", label: "All grades" }}>
                <ul className="divide-y divide-border rounded-md border border-border bg-surface">
                  {home.recentGrades.map((grade, index) => (
                    <li key={index}>
                      <Link href={`/activities/${grade.activityId}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted">
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-foreground">{grade.title}</span>
                          <span className="block text-xs text-muted-foreground">{grade.courseTitle}</span>
                        </span>
                        <span className={`text-sm font-semibold tabular-nums ${grade.passed ? "text-foreground" : "text-danger"}`}>{grade.percent}%</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </div>

          <aside className="space-y-8">
            {nextClass && (
              <Section title="Next class" action={{ href: "/schedule", label: "Schedule" }}>
                <div className="rounded-md border border-border bg-surface p-4">
                  <p className="font-medium text-foreground">{nextClass.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{whenShort(nextClass.startsAt)}</p>
                  {joinable ? <ButtonLink href={nextClass.meetingUrl} target="_blank" rel="noreferrer" className="mt-3" size="sm">Join the class</ButtonLink> : null}
                </div>
              </Section>
            )}

            {home.programmes.length > 0 && (
              <Section title="Your programmes" action={{ href: "/my-programmes", label: "Details" }}>
                <ul className="space-y-3">
                  {home.programmes.map((place) => (
                    <li key={place._id} className="rounded-md border border-border bg-surface p-4 text-sm">
                      <p className="font-medium text-foreground">{place.title}</p>
                      <p className="text-muted-foreground">{place.cohortName ? `${place.cohortName} cohort` : "Self-paced"}</p>
                      {place.nextPayment && (
                        <p className={`mt-2 ${new Date(place.nextPayment.dueDate) < new Date() ? "text-danger" : "text-foreground"}`}>
                          Part {place.nextPayment.number} of {place.nextPayment.of}, {naira(place.nextPayment.amount)}, due {dateShort(place.nextPayment.dueDate)}
                        </p>
                      )}
                      {place.accessExpiresAt && <p className="mt-1 text-xs text-muted-foreground">Access until {dateShort(place.accessExpiresAt)}</p>}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {home.announcements.length > 0 && (
              <Section title="Announcements" action={{ href: "/announcements", label: "All" }}>
                <ul className="divide-y divide-border rounded-md border border-border bg-surface">
                  {home.announcements.map((item) => (
                    <li key={item._id}>
                      <Link href={`/announcements/${item._id}`} className="block px-4 py-3 hover:bg-muted">
                        <span className="block text-xs text-muted-foreground">{item.audienceLabel}</span>
                        <span className="block text-sm font-medium text-foreground">{item.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {(home.certificates.length > 0 || home.attendance.some((item) => item.rate !== null)) && (
              <Section title="Achievements" action={home.certificates.length ? { href: "/certificates", label: "Certificates" } : undefined}>
                <div className="space-y-3 rounded-md border border-border bg-surface p-4 text-sm">
                  {home.certificates.map((certificate) => (
                    <Link key={certificate.code} href={`/verify/${certificate.code}`} className="block text-foreground hover:text-primary">
                      {certificate.title} <Badge className="ml-1">Certificate</Badge>
                    </Link>
                  ))}
                  {home.attendance.filter((item) => item.rate !== null).map((item) => (
                    <div key={item.cohortId} className="space-y-1">
                      <p className="text-foreground">{item.rate}% attendance, {item.cohortName}</p>
                      <Bar percent={item.rate ?? 0} tone={(item.rate ?? 0) < 75 ? "danger" : "success"} />
                    </div>
                  ))}
                </div>
              </Section>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
'@

# ---------------------------------------------------------------- Teaching dashboard
Write-ProjectFile "app/admin/teaching/page.tsx" @'
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Card, ErrorState, PageHeader, PageLoader, Stat } from "@/components/ui";
import { Bar, Section } from "@/components/dashboards/Section";
import { getTeaching, whenShort, type TeachingDashboard } from "@/lib/api/dashboards";

const hours = (value: number | null) => (value === null ? "None yet" : value < 48 ? `${value} hours` : `${Math.round(value / 24)} days`);

export default function TeachingPage() {
  const [data, setData] = useState<TeachingDashboard | null>(null);
  const [failed, setFailed] = useState(false);
  const load = () => getTeaching().then((result) => { setData(result); setFailed(false); }).catch(() => setFailed(true));
  useEffect(() => { load(); }, []);

  if (failed) return <Card><ErrorState title="The teaching dashboard didn't load" onRetry={load} /></Card>;
  if (!data) return <PageLoader />;

  return (
    <div className="space-y-10">
      <PageHeader title="Teaching" description="Your courses and cohorts at a glance: what needs you now, and who needs help." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/admin/marking"><Stat label="Waiting to mark" value={data.marking.waiting} hint={data.marking.oldestHours !== null ? `Oldest waiting ${hours(data.marking.oldestHours)}` : "Nothing waiting"} tone={data.marking.waiting ? "danger" : undefined} /></Link>
        <Stat label="Average time to mark" value={hours(data.marking.averageTurnaroundHours)} hint="Over the last 30 days" />
        <Link href="/admin/discussions"><Stat label="Unanswered questions" value={data.discussions.unanswered} /></Link>
        <Link href="/admin/reports"><Stat label="Open reports" value={data.discussions.openReports} tone={data.discussions.openReports ? "danger" : undefined} /></Link>
      </div>

      <div className="grid gap-10 xl:grid-cols-2">
        <Section title="Classes this week" action={{ href: "/admin/classes", label: "All classes" }}>
          {data.classes.length === 0 ? (
            <p className="text-sm text-muted-foreground">No classes in the next seven days.</p>
          ) : (
            <ul className="divide-y divide-border rounded-md border border-border bg-surface">
              {data.classes.map((item) => (
                <li key={item._id}>
                  <Link href={`/admin/classes/${item._id}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-muted">
                    <span>
                      <span className="block text-sm font-medium text-foreground">{item.title}</span>
                      <span className="block text-xs text-muted-foreground">{whenShort(item.startsAt)}, {item.cohortName}</span>
                    </span>
                    {item.started && !item.attendanceTaken && <Badge tone="warning">Attendance not taken</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Hardest questions">
          {data.hardestQuestions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Appears once questions have been answered at least three times.</p>
          ) : (
            <ul className="space-y-4">
              {data.hardestQuestions.map((item, index) => (
                <li key={index} className="space-y-1">
                  <p className="text-sm text-foreground">{item.question}</p>
                  <p className="text-xs text-muted-foreground">{item.activityTitle}, {item.correctRate}% correct out of {item.answers} answers</p>
                  <Bar percent={item.correctRate} tone={item.correctRate < 50 ? "danger" : "primary"} />
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <Section title="Learners who may need help">
        {data.atRisk.length === 0 ? (
          <p className="text-sm text-muted-foreground">No one is flagged right now.</p>
        ) : (
          <ul className="divide-y divide-border rounded-md border border-border bg-surface">
            {data.atRisk.map((learner) => (
              <li key={learner.userId} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
                <span>
                  <span className="block font-medium text-foreground">{learner.name}</span>
                  <span className="block text-xs text-muted-foreground">{[learner.studentId, ...learner.courses].filter(Boolean).join(", ")}</span>
                </span>
                <span className="text-sm text-danger">{learner.reasons.join(". ")}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Your courses">
        <div className="overflow-x-auto rounded-md border border-border bg-surface">
          <table className="w-full min-w-[36rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="px-4 py-2.5 font-medium">Course</th>
                <th className="px-4 py-2.5 text-right font-medium">Learners</th>
                <th className="px-4 py-2.5 font-medium">Average progress</th>
                <th className="px-4 py-2.5 text-right font-medium">Average grade</th>
                <th className="px-4 py-2.5 text-right font-medium">At risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.courses.map((course) => (
                <tr key={course._id}>
                  <td className="px-4 py-3"><Link href={`/admin/assessments/${course._id}/gradebook`} className="font-medium text-foreground hover:text-primary">{course.title}</Link>{!course.isPublished && <span className="ml-2 text-xs text-muted-foreground">draft</span>}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{course.learners}</td>
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><span className="w-24"><Bar percent={course.averageProgress} /></span><span className="tabular-nums text-muted-foreground">{course.averageProgress}%</span></div></td>
                  <td className="px-4 py-3 text-right tabular-nums">{course.averageGrade === null ? "" : `${course.averageGrade}%`}</td>
                  <td className={`px-4 py-3 text-right tabular-nums ${course.atRisk ? "text-danger" : "text-muted-foreground"}`}>{course.atRisk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}
'@

# ---------------------------------------------------------------- Founder dashboard
Write-ProjectFile "app/admin/page.tsx" @'
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Card, ErrorState, Input, PageHeader, PageLoader, Stat, useErrorDialog } from "@/components/ui";
import { Bar, Section } from "@/components/dashboards/Section";
import { dateShort, getOverview, getPaymentsReport, naira, type Overview } from "@/lib/api/dashboards";

function change(now: number, before: number): string {
  if (!before) return now ? "New this month" : "No payments yet";
  const percent = Math.round(((now - before) / before) * 100);
  return `${percent >= 0 ? "Up" : "Down"} ${Math.abs(percent)}% on last month`;
}

const iso = (date: Date) => date.toISOString().slice(0, 10);

export default function OverviewPage() {
  const showError = useErrorDialog();
  const [data, setData] = useState<Overview | null>(null);
  const [failed, setFailed] = useState(false);
  const [from, setFrom] = useState(iso(new Date(new Date().getFullYear(), new Date().getMonth(), 1)));
  const [to, setTo] = useState(iso(new Date()));
  const [downloading, setDownloading] = useState(false);
  const load = () => getOverview().then((result) => { setData(result); setFailed(false); }).catch(() => setFailed(true));
  useEffect(() => { load(); }, []);

  async function download() {
    setDownloading(true);
    try {
      const rows = await getPaymentsReport(from, to);
      const escape = (value: unknown) => { const text = String(value ?? ""); return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text; };
      const lines = [["Date", "Reference", "Name", "Email", "Student ID", "Type", "Purpose", "Description", "Amount (NGN)"], ...rows.map((row) => [new Date(row.paidAt).toISOString().slice(0, 16).replace("T", " "), row.reference, row.name, row.email, row.studentId, row.type, row.purpose, row.description, row.amount])];
      const url = URL.createObjectURL(new Blob(["\uFEFF" + lines.map((line) => line.map(escape).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `AI-BBI payments ${from} to ${to}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      showError({ title: "The report didn't download", error });
    } finally {
      setDownloading(false);
    }
  }

  if (failed) return <Card><ErrorState title="The dashboard didn't load" onRetry={load} /></Card>;
  if (!data) return <PageLoader />;
  const peak = Math.max(1, ...data.revenue.months.map((month) => month.course + month.programme));

  return (
    <div className="space-y-10">
      <PageHeader title="Overview" description="How AI-BBI is doing: money, learners, admissions and what needs attention." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Revenue this month" value={naira(data.revenue.thisMonth)} hint={change(data.revenue.thisMonth, data.revenue.lastMonth)} />
        <Stat label="Revenue this year" value={naira(data.revenue.thisYear)} />
        <Link href="/admin/learners"><Stat label="Still owed" value={naira(data.owed.outstanding)} hint={data.owed.overdue ? `${naira(data.owed.overdue)} overdue, from ${data.owed.overdueLearners} learner${data.owed.overdueLearners === 1 ? "" : "s"}` : "Nothing overdue"} tone={data.owed.overdue ? "danger" : undefined} /></Link>
        <Stat label="Learners" value={data.learners.total} hint={`${data.learners.newThisMonth} new this month, ${data.learners.activeLast30Days} active in the last 30 days`} />
      </div>

      <Section title="Revenue, last six months">
        <div className="rounded-md border border-border bg-surface p-5">
          <div className="flex h-48 items-end gap-3" role="img" aria-label={data.revenue.months.map((month) => `${month.month}: ${naira(month.course + month.programme)}`).join(", ")}>
            {data.revenue.months.map((month) => (
              <div key={month.month} className="flex h-full flex-1 flex-col justify-end">
                <div className="w-full bg-primary" style={{ height: `${(month.programme / peak) * 100}%` }} />
                <div className="w-full bg-primary/40" style={{ height: `${(month.course / peak) * 100}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-3">
            {data.revenue.months.map((month) => (
              <div key={month.month} className="flex-1 text-center">
                <p className="text-xs text-muted-foreground">{month.month}</p>
                <p className="text-xs font-medium tabular-nums text-foreground">{naira(month.course + month.programme)}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 flex gap-5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="size-2.5 bg-primary" /> Programmes</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 bg-primary/40" /> Short courses</span>
          </p>
        </div>
      </Section>

      <div className="grid gap-10 xl:grid-cols-3">
        <Section title="Needs attention">
          <ul className="divide-y divide-border rounded-md border border-border bg-surface text-sm">
            {[
              { href: "/admin/applications", label: "Applications waiting for a decision", value: data.admissions.awaitingDecision },
              { href: "/admin/enquiries", label: "New enquiries", value: data.attention.newEnquiries },
              { href: "/admin/marking", label: "Work waiting to be marked", value: data.attention.markingBacklog },
              { href: "/admin/reports", label: "Reported posts", value: data.attention.openReports },
            ].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="flex justify-between gap-3 px-4 py-3 hover:bg-muted">
                  <span className="text-foreground">{item.label}</span>
                  <span className={`font-semibold tabular-nums ${item.value ? "text-danger" : "text-muted-foreground"}`}>{item.value}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Admissions" action={{ href: "/admin/applications", label: "Applications" }}>
          <dl className="space-y-2 rounded-md border border-border bg-surface p-4 text-sm">
            {[["Applications, all time", data.admissions.total], ["Offered, not yet paid", data.admissions.offered], ["Enrolled", data.admissions.enrolled], ["On the waiting list", data.admissions.waitlisted], ["Offers that expired", data.admissions.expired]].map(([label, value]) => (
              <div key={label as string} className="flex justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="font-medium tabular-nums text-foreground">{value}</dd></div>
            ))}
          </dl>
        </Section>

        <Section title="Places, renewals and certificates">
          <dl className="space-y-2 rounded-md border border-border bg-surface p-4 text-sm">
            {[["Cohort places", data.learners.cohortPlaces], ["Self-paced places", data.learners.selfPacedPlaces], ["Self-paced access ending in 30 days", data.renewals.endingWithin30Days], ["Renewals in the last 30 days", `${data.renewals.paidLast30Days}, ${naira(data.renewals.paidAmountLast30Days)}`], ["Certificates issued", `${data.certificates.total}, ${data.certificates.thisMonth} this month`]].map(([label, value]) => (
              <div key={label as string} className="flex justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="font-medium tabular-nums text-foreground">{value}</dd></div>
            ))}
          </dl>
        </Section>
      </div>

      <Section title="Cohorts" action={{ href: "/admin/cohorts", label: "All cohorts" }}>
        {data.cohorts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No cohort is open or running.</p>
        ) : (
          <div className="overflow-x-auto rounded-md border border-border bg-surface">
            <table className="w-full min-w-[44rem] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-4 py-2.5 font-medium">Cohort</th>
                  <th className="px-4 py-2.5 text-right font-medium">Places</th>
                  <th className="px-4 py-2.5 font-medium">Fees collected</th>
                  <th className="px-4 py-2.5 text-right font-medium">Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.cohorts.map((cohort) => (
                  <tr key={cohort._id}>
                    <td className="px-4 py-3"><span className="block font-medium text-foreground">{cohort.name}</span><span className="block text-xs text-muted-foreground">{cohort.programme}, {cohort.status === "running" ? "running" : `starts ${dateShort(cohort.startDate)}`}</span></td>
                    <td className="px-4 py-3 text-right tabular-nums">{cohort.places}{cohort.capacity ? ` of ${cohort.capacity}` : ""}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="w-24"><Bar percent={cohort.expected ? (cohort.collected / cohort.expected) * 100 : 0} tone="success" /></span>
                        <span className="tabular-nums text-muted-foreground">{naira(cohort.collected)} of {naira(cohort.expected)}</span>
                      </div>
                    </td>
                    <td className={`px-4 py-3 text-right tabular-nums ${cohort.attendance !== null && cohort.attendance < 75 ? "text-danger" : ""}`}>{cohort.attendance === null ? "" : `${cohort.attendance}%`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section title="Payments report">
        <div className="flex flex-wrap items-end gap-3 rounded-md border border-border bg-surface p-4">
          <label className="text-sm"><span className="mb-1 block text-muted-foreground">From</span><Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
          <label className="text-sm"><span className="mb-1 block text-muted-foreground">To</span><Input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
          <Button loading={downloading} disabled={!from || !to || from > to} onClick={download}>Download CSV</Button>
          <p className="w-full text-xs text-muted-foreground">Every successful payment in those dates, with the learner, reference and amount. Opens in Excel or Google Sheets.</p>
        </div>
      </Section>
    </div>
  );
}
'@

# ---------------------------------------------------------------- Staff menu: Teaching for every staff member
Try-Update "app/admin/layout.tsx" "  Flag,`n" "  Flag,`n  Gauge,`n" "Add Gauge to the icons-extra import in app/admin/layout.tsx by hand."
Try-Update "app/admin/layout.tsx" `
  '  { href: "/admin", label: "Overview", icon: BarChart, exact: true, roles: [ROLES.ADMIN] },' `
  "  { href: `"/admin`", label: `"Overview`", icon: BarChart, exact: true, roles: [ROLES.ADMIN] },`n  { href: `"/admin/teaching`", label: `"Teaching`", icon: Gauge, roles: [ROLES.ADMIN, ROLES.COORDINATOR, ROLES.INSTRUCTOR] }," `
  "Add the Teaching item to the staff menu by hand."

Write-Host ""
Write-Host "Done. Phases 6 and 7 are complete."