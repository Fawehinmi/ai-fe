# AI-BBI - website frontend 3: short courses, programmes list, website editor, enquiries, sitemap
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root "app")) -or -not (Test-Path -LiteralPath (Join-Path $root "package.json"))) { throw "Run this from your FRONTEND project root (the folder with the app folder and package.json)." }
if (-not (Test-Path -LiteralPath (Join-Path $root "components/site/CohortList.tsx"))) { throw "Run website-frontend-2 first." }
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
Write-Host "Website frontend 3"

Add-ToProjectFile "components/ui/icons-extra.tsx" "export const Globe" @'
export const Globe = makeIcon(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5S9.6 5.8 12 3.5z" />
  </>,
  "Globe"
);

export const Inbox = makeIcon(
  <>
    <path d="M4 13.5 6.5 5h11l2.5 8.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" />
    <path d="M4 13.5h4.5l1 2h5l1-2H20" />
  </>,
  "Inbox"
);
'@

# ---------------------------------------------------------------- Short courses
Write-ProjectFile "components/site/course-format.ts" @'
export const LESSON_TYPES: Record<string, string> = {
  video: "Video",
  text: "Reading",
  pdf: "PDF notes",
  slides: "Slides",
  coding: "Coding exercise",
  lab: "Lab",
  link: "External link",
  project: "Project brief",
  file: "File",
};

export function totalTime(minutes: number): string {
  if (!minutes) return "";
  if (minutes < 60) return `${minutes} minutes`;
  const hours = Math.round((minutes / 60) * 2) / 2;
  return `about ${hours} hour${hours === 1 ? "" : "s"}`;
}
'@

Write-ProjectFile "app/(site)/short-courses/page.tsx" @'
import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeading, SitePage } from "@/components/site/SiteChrome";
import { totalTime } from "@/components/site/course-format";
import { getShortCourses, naira } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Short courses | AI-BBI",
  description: "Focused AI courses you can take on your own, at your own pace. Some are free.",
};

export default async function ShortCoursesPage() {
  const courses = (await getShortCourses()) ?? [];
  return (
    <SitePage>
      <SiteHeading title="Short courses" intro="Learn one skill at your own pace. Pay once, keep access, and try the free lessons before you buy." />
      {courses.length === 0 ? (
        <p className="text-muted-foreground">New courses are on the way. Check back soon.</p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {courses.map((course) => (
            <li key={course._id}>
              <Link href={`/short-courses/${course._id}`} className="group grid gap-2 py-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8">
                <span className="min-w-0">
                  <span className="block text-lg font-semibold text-foreground group-hover:text-primary">{course.title}</span>
                  {course.description && <span className="mt-1 block max-w-2xl text-muted-foreground">{course.description}</span>}
                  <span className="mt-2 block text-sm text-muted-foreground">
                    {[course.level, `${course.lessons} lesson${course.lessons === 1 ? "" : "s"}`, totalTime(course.minutes), course.programme ? `part of ${course.programme.title}` : ""]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </span>
                <span className="text-lg font-semibold text-foreground sm:text-right">{course.price ? naira(course.price) : "Free"}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SitePage>
  );
}
'@

Write-ProjectFile "app/(site)/short-courses/[id]/page.tsx" @'
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui";
import { SitePage } from "@/components/site/SiteChrome";
import { LESSON_TYPES, totalTime } from "@/components/site/course-format";
import { getShortCourse, naira } from "@/lib/site-data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getShortCourse((await params).id);
  if (!course) return { title: "Course not found | AI-BBI" };
  return { title: `${course.title} | AI-BBI`, description: course.description, openGraph: { title: course.title, description: course.description } };
}

export default async function ShortCoursePage({ params }: Props) {
  const course = await getShortCourse((await params).id);
  if (!course) notFound();
  const freeLessons = course.outline.reduce((sum, module) => sum + module.lessons.filter((lesson) => lesson.isFree).length, 0);

  return (
    <SitePage>
      <Link href="/short-courses" className="text-sm text-muted-foreground hover:text-foreground">
        All short courses
      </Link>
      <div className="mt-6 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{course.title}</h1>
          {course.description && <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{course.description}</p>}
          {course.skills.length > 0 && (
            <p className="mt-6 text-foreground">
              <span className="font-semibold">You will learn: </span>
              {course.skills.join(", ")}.
            </p>
          )}
          {course.instructors.length > 0 && <p className="mt-2 text-muted-foreground">Taught by {course.instructors.join(" and ")}.</p>}

          <section aria-labelledby="outline" className="mt-12">
            <h2 id="outline" className="text-xl font-semibold text-foreground">
              What&apos;s inside
            </h2>
            <ol className="mt-4 space-y-6">
              {course.outline.map((module) => (
                <li key={module._id}>
                  <h3 className="font-semibold text-foreground">{module.title}</h3>
                  {module.description && <p className="mt-1 text-sm text-muted-foreground">{module.description}</p>}
                  <ul className="mt-2 divide-y divide-border border-y border-border">
                    {module.lessons.map((lesson) => (
                      <li key={lesson._id} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                        <span className="text-foreground">{lesson.title}</span>
                        <span className="shrink-0 text-muted-foreground">
                          {[LESSON_TYPES[lesson.contentType] ?? lesson.contentType, lesson.minutes ? `${lesson.minutes} min` : "", lesson.isFree ? "free preview" : ""]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="rounded-md border border-border bg-surface p-6 lg:sticky lg:top-24">
          <p className="text-3xl font-semibold text-foreground">{course.price ? naira(course.price) : "Free"}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {[`${course.lessons} lessons`, totalTime(course.minutes), course.level].filter(Boolean).join(", ")}
          </p>
          <ButtonLink href={`/courses/${course._id}`} className="mt-5 w-full justify-center">
            {course.price ? "Enroll now" : "Start free"}
          </ButtonLink>
          <p className="mt-3 text-xs text-muted-foreground">
            {course.price ? "Pay by card, transfer or USSD through Paystack. " : ""}
            {freeLessons ? `Try ${freeLessons} free lesson${freeLessons === 1 ? "" : "s"} first.` : "You'll need an account, which is free."}
          </p>
          {course.programme && (
            <p className="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">
              Also part of{" "}
              <Link href={`/programmes/${course.programme.slug}`} className="font-medium text-primary underline underline-offset-2">
                {course.programme.title}
              </Link>
              .
            </p>
          )}
        </aside>
      </div>
    </SitePage>
  );
}
'@

# ---------------------------------------------------------------- Programmes list (each programme's own page is unchanged)
$oldProgrammes = Join-Path $root "app/programmes/page.tsx"
if ((Test-Path -LiteralPath $oldProgrammes) -and -not (Test-Path -LiteralPath (Join-Path $root "backups/programmes-page.tsx.txt"))) {
  [System.IO.Directory]::CreateDirectory((Join-Path $root "backups")) | Out-Null
  Copy-Item -LiteralPath $oldProgrammes -Destination (Join-Path $root "backups/programmes-page.tsx.txt")
  Write-Host "  saved the old programmes list to backups/programmes-page.tsx.txt"
}
Write-ProjectFile "app/programmes/page.tsx" @'
import type { Metadata } from "next";
import Link from "next/link";
import { CohortList } from "@/components/site/CohortList";
import { SiteHeading } from "@/components/site/SiteChrome";
import { getHome } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Programmes | AI-BBI",
  description: "Structured AI programmes, self-paced or in a cohort with live classes, priced in naira and payable in parts.",
};

const MODES: Record<string, string> = { online: "online", hybrid: "hybrid", physical: "in person" };

export default async function ProgrammesPage() {
  const home = await getHome();
  const programmes = home?.programmes ?? [];
  return (
    <>
      <SiteHeading title="Programmes" intro="Several courses that build on each other, from the basics to real projects. Learn self-paced, or join a cohort for live classes and instructor marking." />
      {programmes.length === 0 ? (
        <p className="text-muted-foreground">New programmes are being prepared. Check back soon.</p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {programmes.map((programme) => (
            <li key={programme.slug}>
              <Link href={`/programmes/${programme.slug}`} className="group block py-6">
                <span className="block text-xl font-semibold text-foreground group-hover:text-primary">{programme.title}</span>
                {programme.summary && <span className="mt-1 block max-w-3xl text-muted-foreground">{programme.summary}</span>}
                <span className="mt-2 block text-sm text-muted-foreground">
                  {[
                    programme.duration,
                    programme.levels ? `${programme.levels} level${programme.levels === 1 ? "" : "s"}` : "",
                    programme.learningModes.map((mode) => MODES[mode] ?? mode).join(" or "),
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {home && home.cohorts.length > 0 && (
        <section aria-labelledby="open" className="mt-14">
          <h2 id="open" className="mb-4 text-xl font-semibold text-foreground">
            Cohorts open for applications
          </h2>
          <CohortList cohorts={home.cohorts} />
        </section>
      )}
    </>
  );
}
'@

# ---------------------------------------------------------------- Admin API
Write-ProjectFile "lib/api/site-admin.ts" @'
import { jsonBody, request } from "./http";

export type FaqGroup = "fees" | "learning" | "certificates" | "robotics" | "general";
export const FAQ_GROUPS: { value: FaqGroup; label: string }[] = [
  { value: "fees", label: "Fees and payment" },
  { value: "learning", label: "Learning with us" },
  { value: "certificates", label: "Certificates" },
  { value: "robotics", label: "Robotics bootcamp" },
  { value: "general", label: "Everything else" },
];

export interface EditableSiteContent {
  hero: { headline: string; intro: string };
  about: string;
  faqs: { question: string; answer: string; group: FaqGroup }[];
  legal: { privacy: string; terms: string; refunds: string };
  legalReviewed: boolean;
  updatedAt?: string;
}

export function getSiteContent(): Promise<EditableSiteContent> {
  return request("/api/admin/site-content", undefined, "The website words couldn't be loaded.");
}

export function saveSiteContent(content: EditableSiteContent): Promise<EditableSiteContent> {
  const body = {
    hero: content.hero,
    about: content.about,
    faqs: content.faqs.map((faq) => ({ question: faq.question, answer: faq.answer, group: faq.group })),
    legal: { privacy: content.legal.privacy, terms: content.legal.terms, refunds: content.legal.refunds },
    legalReviewed: content.legalReviewed,
  };
  return request("/api/admin/site-content", jsonBody(body, "PUT"), "The website words weren't saved.");
}

/** Text still in [square brackets], not counting Markdown links */
export function unfinished(text: string): number {
  return (text.match(/\[[^\]]+\](?!\()/g) ?? []).length;
}

export type EnquiryStatus = "new" | "replied" | "closed";
export const TOPIC_LABELS: Record<string, string> = {
  programmes: "A programme or cohort",
  short_courses: "A short course",
  robotics: "The robotics bootcamp",
  payments: "Fees and payments",
  partnership: "Working with us",
  other: "Something else",
};

export interface Enquiry {
  _id: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  status: EnquiryStatus;
  staffNote: string;
  handledBy?: { firstName?: string; lastName?: string } | null;
  handledAt?: string;
  createdAt: string;
}

export function listEnquiries(status: EnquiryStatus | "", page: number) {
  const query = new URLSearchParams({ page: String(page) });
  if (status) query.set("status", status);
  return request<{ items: Enquiry[]; total: number; page: number; pageSize: number; statusCounts: Partial<Record<EnquiryStatus, number>> }>(
    `/api/admin/enquiries?${query}`,
    undefined,
    "Enquiries couldn't be loaded."
  );
}

export function updateEnquiry(id: string, changes: { status?: EnquiryStatus; staffNote?: string }): Promise<Enquiry> {
  return request(`/api/admin/enquiries/${id}`, jsonBody(changes, "PATCH"), "The enquiry wasn't updated.");
}
'@

# ---------------------------------------------------------------- Website editor
Write-ProjectFile "app/admin/website/page.tsx" @'
"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Alert, Button, Card, ErrorState, Field, Input, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { FAQ_GROUPS, getSiteContent, saveSiteContent, unfinished, type EditableSiteContent, type FaqGroup } from "@/lib/api/site-admin";
import { cn } from "@/lib/utils";

type Tab = "home" | "about" | "faqs" | "legal";
type LegalKey = "privacy" | "terms" | "refunds";
const LEGAL: { key: LegalKey; label: string; href: string }[] = [
  { key: "privacy", label: "Privacy notice", href: "/privacy" },
  { key: "terms", label: "Terms of use", href: "/terms" },
  { key: "refunds", label: "Refund policy", href: "/refunds" },
];

export default function WebsiteEditorPage() {
  const showError = useErrorDialog();
  const [saved, setSaved] = useState<EditableSiteContent | null>(null);
  const [draft, setDraft] = useState<EditableSiteContent | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [legalKey, setLegalKey] = useState<LegalKey>("privacy");
  const [saving, setSaving] = useState(false);

  const load = () =>
    getSiteContent()
      .then((content) => {
        setSaved(content);
        setDraft(content);
        setFailed(false);
      })
      .catch(() => setFailed(true));

  useEffect(() => {
    load();
  }, []);

  if (failed) return <Card><ErrorState title="The website words didn't load" onRetry={load} /></Card>;
  if (!draft || !saved) return <PageLoader />;

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const update = (changes: Partial<EditableSiteContent>) => setDraft({ ...draft, ...changes });
  const legalText = LEGAL.map((page) => draft.legal[page.key]).join("\n");
  const counts: Record<Tab, number> = {
    home: unfinished(draft.hero.headline + draft.hero.intro),
    about: unfinished(draft.about),
    faqs: unfinished(draft.faqs.map((faq) => faq.answer).join("\n")),
    legal: unfinished(legalText),
  };

  async function save() {
    if (!draft) return;
    setSaving(true);
    try {
      const result = await saveSiteContent(draft);
      setSaved(result);
      setDraft(result);
      toast.success("Saved. The website updates within a few minutes.");
    } catch (error) {
      showError({ title: "The website words weren't saved", error });
    } finally {
      setSaving(false);
    }
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "home", label: "Home page" },
    { key: "about", label: "About" },
    { key: "faqs", label: "FAQs" },
    { key: "legal", label: "Legal pages" },
  ];

  return (
    <>
      <PageHeader title="Website" description="The words on the public website. Contact details and socials come from Settings." />

      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-border" role="tablist">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={cn(
              "-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium",
              tab === item.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
            {counts[item.key] > 0 && <span className="ml-1.5 rounded bg-warning-soft px-1.5 text-xs text-warning">{counts[item.key]}</span>}
          </button>
        ))}
      </div>

      {counts[tab] > 0 && (
        <Alert tone="warning" className="mb-6">
          {counts[tab]} part{counts[tab] === 1 ? " is" : "s are"} still in [square brackets]. Replace them before launch. They show highlighted on the website.
        </Alert>
      )}

      <Card>
        {tab === "home" && (
          <div className="max-w-2xl space-y-5">
            <Field label="Headline" htmlFor="hero-headline" hint={`${draft.hero.headline.length} of 140 characters`}>
              <Input id="hero-headline" maxLength={140} value={draft.hero.headline} onChange={(event) => update({ hero: { ...draft.hero, headline: event.target.value } })} />
            </Field>
            <Field label="Introduction" htmlFor="hero-intro" hint={`${draft.hero.intro.length} of 400 characters`}>
              <TextArea id="hero-intro" rows={4} maxLength={400} value={draft.hero.intro} onChange={(event) => update({ hero: { ...draft.hero, intro: event.target.value } })} />
            </Field>
            <a href="/" target="_blank" className="inline-block text-sm font-medium text-primary underline underline-offset-2">View the home page</a>
          </div>
        )}

        {tab === "about" && (
          <div className="space-y-3">
            <MarkdownEditor value={draft.about} onChange={(value: string) => update({ about: value ?? "" })} />
            <a href="/about" target="_blank" className="inline-block text-sm font-medium text-primary underline underline-offset-2">View the About page</a>
          </div>
        )}

        {tab === "faqs" && (
          <div className="space-y-4">
            {draft.faqs.map((faq, index) => {
              const change = (changes: Partial<(typeof draft.faqs)[number]>) =>
                update({ faqs: draft.faqs.map((item, position) => (position === index ? { ...item, ...changes } : item)) });
              return (
                <div key={index} className="space-y-3 rounded-md border border-border p-4">
                  <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
                    <Input aria-label="Question" placeholder="Question" value={faq.question} onChange={(event) => change({ question: event.target.value })} />
                    <SelectInput aria-label="Group" value={faq.group} onChange={(event) => change({ group: event.target.value as FaqGroup })}>
                      {FAQ_GROUPS.map((group) => (
                        <option key={group.value} value={group.value}>{group.label}</option>
                      ))}
                    </SelectInput>
                  </div>
                  <TextArea aria-label="Answer" placeholder="Answer" rows={3} value={faq.answer} onChange={(event) => change({ answer: event.target.value })} />
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" disabled={index === 0} onClick={() => {
                      const list = [...draft.faqs];
                      [list[index - 1], list[index]] = [list[index], list[index - 1]];
                      update({ faqs: list });
                    }}>Up</Button>
                    <Button size="sm" variant="ghost" disabled={index === draft.faqs.length - 1} onClick={() => {
                      const list = [...draft.faqs];
                      [list[index + 1], list[index]] = [list[index], list[index + 1]];
                      update({ faqs: list });
                    }}>Down</Button>
                    <Button size="sm" variant="ghost" className="text-danger" onClick={() => update({ faqs: draft.faqs.filter((_, position) => position !== index) })}>Remove</Button>
                  </div>
                </div>
              );
            })}
            <Button variant="secondary" size="sm" disabled={draft.faqs.length >= 40} onClick={() => update({ faqs: [...draft.faqs, { question: "", answer: "", group: "general" }] })}>
              Add a question
            </Button>
          </div>
        )}

        {tab === "legal" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-56">
                <SelectInput aria-label="Page" value={legalKey} onChange={(event) => setLegalKey(event.target.value as LegalKey)}>
                  {LEGAL.map((page) => (
                    <option key={page.key} value={page.key}>{page.label}</option>
                  ))}
                </SelectInput>
              </div>
              <a href={LEGAL.find((page) => page.key === legalKey)!.href} target="_blank" className="text-sm font-medium text-primary underline underline-offset-2">View this page</a>
            </div>
            <MarkdownEditor key={legalKey} value={draft.legal[legalKey]} onChange={(value: string) => update({ legal: { ...draft.legal, [legalKey]: value ?? "" } })} />
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" className="mt-0.5 size-4" checked={draft.legalReviewed} onChange={(event) => update({ legalReviewed: event.target.checked })} />
              <span>
                <span className="block font-medium text-foreground">A lawyer has reviewed these pages</span>
                <span className="block text-muted-foreground">These are drafts until checked by a lawyer qualified in Nigeria.</span>
              </span>
            </label>
          </div>
        )}
      </Card>

      {dirty && (
        <div className="sticky bottom-0 mt-6 flex items-center justify-between gap-3 border-t border-border bg-background/95 py-4 backdrop-blur">
          <span className="text-sm text-muted-foreground">Unsaved changes</span>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setDraft(saved)}>Undo changes</Button>
            <Button loading={saving} onClick={save}>Save</Button>
          </div>
        </div>
      )}
    </>
  );
}
'@

# ---------------------------------------------------------------- Enquiries inbox
Write-ProjectFile "app/admin/enquiries/page.tsx" @'
"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge, Button, Card, Chip, EmptyState, ErrorState, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { Inbox } from "@/components/ui/icons-extra";
import { TextArea } from "@/components/ui/TextArea";
import { relativeTime } from "@/lib/api/notifications";
import { listEnquiries, TOPIC_LABELS, updateEnquiry, type Enquiry, type EnquiryStatus } from "@/lib/api/site-admin";

const STATUS: { value: EnquiryStatus | ""; label: string }[] = [
  { value: "new", label: "New" },
  { value: "replied", label: "Replied" },
  { value: "closed", label: "Closed" },
  { value: "", label: "All" },
];

function whatsapp(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7) return null;
  return `https://wa.me/${digits.startsWith("0") ? `234${digits.slice(1)}` : digits}`;
}

export default function EnquiriesPage() {
  const showError = useErrorDialog();
  const [status, setStatus] = useState<EnquiryStatus | "">("new");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Awaited<ReturnType<typeof listEnquiries>> | null>(null);
  const [failed, setFailed] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await listEnquiries(status, page));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [status, page]);

  useEffect(() => {
    load();
  }, [load]);

  async function change(item: Enquiry, changes: { status?: EnquiryStatus; staffNote?: string }, message: string) {
    setBusy(item._id);
    try {
      await updateEnquiry(item._id, changes);
      toast.success(message);
      await load();
    } catch (error) {
      showError({ title: "The enquiry wasn't updated", error });
    } finally {
      setBusy(null);
    }
  }

  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <PageHeader title="Enquiries" description="Messages sent from the contact page." />
      <div className="mb-5 flex gap-2 overflow-x-auto">
        {STATUS.map((option) => (
          <Chip key={option.label} selected={status === option.value} count={option.value ? data?.statusCounts[option.value] ?? 0 : undefined} onClick={() => { setStatus(option.value); setPage(1); }}>
            {option.label}
          </Chip>
        ))}
      </div>

      {failed ? (
        <Card><ErrorState title="Enquiries didn't load" onRetry={load} /></Card>
      ) : !data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <Card><EmptyState icon={<Inbox className="size-5" />} title={status === "new" ? "No new messages" : "Nothing here"} description="Messages from the contact page appear here." /></Card>
      ) : (
        <ul className="space-y-3">
          {data.items.map((item) => {
            const chat = item.phone ? whatsapp(item.phone) : null;
            const note = notes[item._id] ?? item.staffNote;
            return (
              <li key={item._id} className="rounded-md border border-border bg-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-foreground">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.email}
                      {item.phone ? `, ${item.phone}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge>{TOPIC_LABELS[item.topic] ?? item.topic}</Badge>
                    {item.status === "new" ? <Badge tone="primary" dot>New</Badge> : item.status === "replied" ? <Badge tone="success" dot>Replied</Badge> : <Badge>Closed</Badge>}
                    <span className="text-xs text-muted-foreground">{relativeTime(item.createdAt)}</span>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line text-foreground">{item.message}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={`mailto:${item.email}?subject=${encodeURIComponent("Re: your message to AI-BBI")}`}
                    className="inline-flex h-8 items-center rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    Reply by email
                  </a>
                  {chat && (
                    <a href={chat} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-muted">
                      WhatsApp
                    </a>
                  )}
                  {item.status !== "replied" && <Button size="sm" variant="secondary" disabled={busy === item._id} onClick={() => change(item, { status: "replied" }, "Marked as replied")}>Mark replied</Button>}
                  {item.status !== "closed" ? (
                    <Button size="sm" variant="ghost" disabled={busy === item._id} onClick={() => change(item, { status: "closed" }, "Closed")}>Close</Button>
                  ) : (
                    <Button size="sm" variant="ghost" disabled={busy === item._id} onClick={() => change(item, { status: "new" }, "Reopened")}>Reopen</Button>
                  )}
                </div>

                <div className="mt-4 space-y-2 border-t border-border pt-4">
                  <TextArea aria-label="Private note" placeholder="Private note for staff" rows={2} value={note} onChange={(event) => setNotes((current) => ({ ...current, [item._id]: event.target.value }))} />
                  {note !== item.staffNote && (
                    <Button size="sm" variant="secondary" loading={busy === item._id} onClick={() => change(item, { staffNote: note }, "Note saved")}>Save note</Button>
                  )}
                  {item.handledBy && (
                    <p className="text-xs text-muted-foreground">
                      Last handled by {[item.handledBy.firstName, item.handledBy.lastName].filter(Boolean).join(" ")}
                      {item.handledAt ? `, ${relativeTime(item.handledAt)}` : ""}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {lastPage > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>Page {page} of {lastPage}</span>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <Button size="sm" variant="secondary" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}
    </>
  );
}
'@

# ---------------------------------------------------------------- Staff menu gets Website and Enquiries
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
  UserCheck,
  Users,
} from "@/components/ui/icons-extra";
import { hasRole, rolesOf, ROLES, staffAreaLabel, staffHomeFor, type Role } from "@/lib/roles";

const STAFF_NAV: (NavItem & { roles: Role[] })[] = [
  { href: "/admin", label: "Overview", icon: BarChart, exact: true, roles: [ROLES.ADMIN] },
  { href: "/admin/applications", label: "Applications", icon: ClipboardCheck, roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, roles: [ROLES.ADMIN, ROLES.COORDINATOR] },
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
  { href: "/admin/website", label: "Website", icon: Globe, roles: [ROLES.ADMIN] },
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

# ---------------------------------------------------------------- Search engines
Write-ProjectFile "app/sitemap.ts" @'
import type { MetadataRoute } from "next";
import { getHome, getShortCourses } from "@/lib/site-data";

const BASE = (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [home, courses] = await Promise.all([getHome(), getShortCourses()]);
  const pages = ["", "/programmes", "/short-courses", "/admissions", "/about", "/faq", "/contact", "/privacy", "/terms", "/refunds"];
  return [
    ...pages.map((path) => ({ url: `${BASE}${path}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.7 })),
    ...(home?.programmes ?? []).map((programme) => ({ url: `${BASE}/programmes/${programme.slug}`, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...(courses ?? []).map((course) => ({ url: `${BASE}/short-courses/${course._id}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
'@

Write-ProjectFile "app/robots.ts" @'
import type { MetadataRoute } from "next";

const BASE = (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api", "/dashboard", "/learn", "/activities", "/grades", "/notifications", "/discussions", "/schedule", "/payments", "/profile", "/my-programmes", "/applications", "/apply", "/admission-letter", "/signin", "/signup", "/onboarding"],
    },
    sitemap: `${BASE}/sitemap.xml`,
  };
}
'@

Write-Host ""
Write-Host "Done. The website is complete."