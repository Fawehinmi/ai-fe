"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button, Card, ErrorState, Field, Input, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { Dialog } from "@/components/ui/Dialog";
import { SelectInput } from "@/components/ui/SelectInput";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import {
  createAnnouncement,
  getAnnouncement,
  SCOPE_DESCRIPTIONS,
  SCOPE_LABELS,
  updateAnnouncement,
  type Announcement,
  type AnnouncementScope,
} from "@/lib/api/announcements";
import { cohortProgrammeId, listCohorts, type Cohort } from "@/lib/api/cohorts";
import { getCourses, type Course } from "@/lib/api/courses";
import { listProgrammes, type ProgrammeListItem } from "@/lib/api/programmes";
import { hasRole, rolesOf, ROLES } from "@/lib/roles";
import { cn } from "@/lib/utils";

export default function ComposePage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Compose />
    </Suspense>
  );
}

function Compose() {
  const router = useRouter();
  const editId = useSearchParams().get("edit");
  const { data: session } = useSession();
  const showError = useErrorDialog();
  const admin = hasRole(rolesOf(session), ROLES.ADMIN);

  const [courses, setCourses] = useState<Course[]>([]);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [programmes, setProgrammes] = useState<ProgrammeListItem[]>([]);
  const [existing, setExisting] = useState<Announcement | null>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const [scope, setScope] = useState<AnnouncementScope>("course");
  const [targetId, setTargetId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [sendEmail, setSendEmail] = useState(true);
  const [pinned, setPinned] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        if (editId) {
          const announcement = await getAnnouncement(editId);
          setExisting(announcement);
          setTitle(announcement.title);
          setBody(announcement.body);
          setPinned(announcement.pinned);
        } else {
          const [courseList, cohortList, programmeList] = await Promise.all([
            getCourses().catch(() => []),
            listCohorts().catch(() => []),
            listProgrammes().catch(() => []),
          ]);
          setCourses(courseList);
          setCohorts(cohortList);
          setProgrammes(programmeList);
          setTargetId(courseList[0]?._id ?? "");
        }
        setLoaded(true);
      } catch {
        setFailed(true);
      }
    })();
  }, [editId]);

  const scopes = useMemo(() => {
    const list: AnnouncementScope[] = [];
    if (courses.length) list.push("course");
    if (cohorts.length) list.push("cohort");
    if (programmes.length) list.push("programme");
    if (admin) list.push("everyone");
    return list;
  }, [courses, cohorts, programmes, admin]);

  function changeScope(next: AnnouncementScope) {
    setScope(next);
    setTargetId(next === "course" ? courses[0]?._id ?? "" : next === "cohort" ? cohorts[0]?._id ?? "" : next === "programme" ? programmes[0]?._id ?? "" : "");
  }

  const audience = (() => {
    if (scope === "everyone") return "every active account on AI-BBI";
    if (scope === "course") return `everyone taking ${courses.find((course) => course._id === targetId)?.title ?? "the course"}`;
    if (scope === "cohort") return `the ${cohorts.find((cohort) => cohort._id === targetId)?.name ?? ""} cohort`;
    return `every learner in ${programmes.find((programme) => programme._id === targetId)?.title ?? "the programme"}`;
  })();

  const ready = title.trim() && body.trim() && (editId || scope === "everyone" || targetId);

  async function post() {
    setSaving(true);
    try {
      if (existing) {
        await updateAnnouncement(existing._id, { title: title.trim(), body: body.trim(), pinned });
        toast.success("Announcement saved");
      } else {
        const created = await createAnnouncement({
          title: title.trim(),
          body: body.trim(),
          scope,
          ...(scope === "course" ? { courseId: targetId } : scope === "cohort" ? { cohortId: targetId } : scope === "programme" ? { programmeId: targetId } : {}),
          sendEmail,
          pinned,
        });
        toast.success(`Posted to ${created.recipientsCount ?? 0} ${created.recipientsCount === 1 ? "person" : "people"}`);
      }
      router.push("/admin/announcements");
    } catch (error) {
      setSaving(false);
      setConfirming(false);
      showError({ title: existing ? "The announcement wasn't saved" : "The announcement wasn't posted", error });
    }
  }

  const back = (
    <Link href="/admin/announcements" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Announcements
    </Link>
  );

  if (failed) {
    return (
      <>
        {back}
        <Card>
          <ErrorState title="This page didn't load" onRetry={() => router.refresh()} />
        </Card>
      </>
    );
  }
  if (!loaded) return <PageLoader />;

  return (
    <>
      {back}
      <PageHeader
        title={existing ? "Edit announcement" : "New announcement"}
        description={existing ? `To ${existing.audienceLabel}. Edits are shown as edited and aren't sent again.` : "Choose who it's for, then write it."}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <Card>
          <div className="space-y-5">
            <Field label="Title" htmlFor="announcement-title">
              <Input id="announcement-title" placeholder="Week 3 class moves to Thursday" value={title} onChange={(event) => setTitle(event.target.value)} />
            </Field>
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">Message</p>
              <MarkdownEditor value={body} onChange={(value: string) => setBody(value ?? "")} />
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          {!existing && (
            <Card>
              <fieldset className="space-y-3">
                <legend className="mb-2 text-sm font-semibold text-foreground">Who it&apos;s for</legend>
                {scopes.length === 0 && <p className="text-sm text-muted-foreground">You don&apos;t teach or coordinate anything yet.</p>}
                <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
                  {scopes.map((option) => (
                    <label key={option} className={cn("flex cursor-pointer items-start gap-3 px-3 py-2.5", scope === option ? "bg-primary-soft" : "hover:bg-muted")}>
                      <input type="radio" name="scope" className="mt-1 size-4" checked={scope === option} onChange={() => changeScope(option)} />
                      <span>
                        <span className={cn("block text-sm font-medium", scope === option ? "text-primary" : "text-foreground")}>{SCOPE_LABELS[option]}</span>
                        <span className="block text-xs text-muted-foreground">{SCOPE_DESCRIPTIONS[option]}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {scope === "course" && (
                  <SelectInput aria-label="Course" value={targetId} onChange={(event) => setTargetId(event.target.value)}>
                    {courses.map((course) => (
                      <option key={course._id} value={course._id}>
                        {course.title}
                      </option>
                    ))}
                  </SelectInput>
                )}
                {scope === "cohort" && (
                  <SelectInput aria-label="Cohort" value={targetId} onChange={(event) => setTargetId(event.target.value)}>
                    {cohorts.map((cohort) => (
                      <option key={cohort._id} value={cohort._id}>
                        {cohort.name}
                        {programmes.find((programme) => programme._id === cohortProgrammeId(cohort)) ? `, ${programmes.find((programme) => programme._id === cohortProgrammeId(cohort))?.title}` : ""}
                      </option>
                    ))}
                  </SelectInput>
                )}
                {scope === "programme" && (
                  <SelectInput aria-label="Programme" value={targetId} onChange={(event) => setTargetId(event.target.value)}>
                    {programmes.map((programme) => (
                      <option key={programme._id} value={programme._id}>
                        {programme.title}
                      </option>
                    ))}
                  </SelectInput>
                )}
              </fieldset>
            </Card>
          )}

          <Card>
            <div className="space-y-3">
              {!existing && (
                <label className="flex cursor-pointer items-start gap-3 text-sm">
                  <input type="checkbox" className="mt-0.5 size-4" checked={sendEmail} onChange={(event) => setSendEmail(event.target.checked)} />
                  <span>
                    <span className="block font-medium text-foreground">Also send by email</span>
                    <span className="block text-xs text-muted-foreground">To everyone who hasn&apos;t switched announcement emails off.</span>
                  </span>
                </label>
              )}
              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input type="checkbox" className="mt-0.5 size-4" checked={pinned} onChange={(event) => setPinned(event.target.checked)} />
                <span>
                  <span className="block font-medium text-foreground">Pin to the top</span>
                  <span className="block text-xs text-muted-foreground">Keeps it first until you unpin it.</span>
                </span>
              </label>
              <Button fullWidth disabled={!ready || saving} loading={saving && Boolean(existing)} onClick={() => (existing ? post() : setConfirming(true))}>
                {existing ? "Save changes" : "Post announcement"}
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Dialog open={confirming} onClose={() => setConfirming(false)} title="Post this announcement?">
        <div className="space-y-4">
          <p className="text-sm text-foreground">
            It goes to {audience}, in the app{sendEmail ? " and by email" : ""}. Once posted, it can be edited or deleted but not unsent.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              Not yet
            </Button>
            <Button loading={saving} onClick={post}>
              Post it
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
