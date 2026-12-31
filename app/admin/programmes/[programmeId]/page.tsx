"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  Field,
  Input,
  PageHeader,
  PageLoader,
  Tab,
  TabBar,
  useErrorDialog,
  type BadgeTone,
} from "@/components/ui";
import { MoveButtons } from "@/components/admin/MoveButtons";
import { Dialog } from "@/components/ui/Dialog";
import { ChevronLeft, Plus, Search } from "@/components/ui/icons";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import { CohortDialog } from "@/components/admin/CohortDialog";
import { PeoplePicker } from "@/components/admin/PeoplePicker";
import {
  ALL_LEARNING_MODES,
  COHORT_STATUS_LABELS,
  LEARNING_MODE_LABELS,
  personName,
  type Cohort,
  type CohortStatus,
  type LearningMode,
} from "@/lib/api/cohorts";
import { setCoursePlacement } from "@/lib/api/course-placement";
import { getCourses, type Course } from "@/lib/api/courses";
import {
  addProgrammeLevel,
  CERTIFICATE_TYPE_LABELS,
  deleteProgramme,
  deleteProgrammeLevel,
  getProgramme,
  setProgrammeCoordinators,
  toggleProgrammePublish,
  updateProgramme,
  updateProgrammeLevel,
  type CertificateType,
  type ProgrammeCourse,
  type ProgrammeDetail,
  type ProgrammeLevel,
} from "@/lib/api/programmes";
import { hasRole, rolesOf, ROLES } from "@/lib/roles";
import { formatDate, formatMoney } from "@/lib/utils";

const COHORT_TONES: Record<CohortStatus, BadgeTone> = {
  planned: "neutral",
  open: "primary",
  running: "success",
  completed: "neutral",
  cancelled: "danger",
};

const PARTS = [
  { key: "courses", label: "Levels and courses" },
  { key: "cohorts", label: "Cohorts and coordinators" },
  { key: "about", label: "Website page" },
  { key: "self-paced", label: "Self-paced" },
] as const;

function sortLevels(levels: ProgrammeLevel[]): ProgrammeLevel[] {
  return [...levels].sort((a, b) => a.order - b.order);
}

export default function ProgrammePage() {
  const { programmeId } = useParams<{ programmeId: string }>();
  const router = useRouter();
  const { data: session } = useSession();
  const isAdmin = hasRole(rolesOf(session), ROLES.ADMIN);
  const showError = useErrorDialog();

  const [programme, setProgramme] = useState<ProgrammeDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [tab, setTab] = useState<(typeof PARTS)[number]["key"]>("courses");
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setProgramme(await getProgramme(programmeId));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [programmeId]);

  useEffect(() => {
    load();
  }, [load]);

  async function togglePublish() {
    if (!programme) return;
    setPublishing(true);
    try {
      const updated = await toggleProgrammePublish(programme._id);
      toast.success(updated.isPublished ? "Programme published" : "Programme moved back to draft");
      await load();
    } catch (error) {
      showError({ title: "The programme's status wasn't changed", error });
    } finally {
      setPublishing(false);
    }
  }

  async function remove() {
    if (!programme) return;
    setDeleting(true);
    try {
      await deleteProgramme(programme._id);
      toast.success("Programme deleted");
      router.push("/admin/programmes");
    } catch (error) {
      setConfirmingDelete(false);
      showError({ title: "The programme wasn't deleted", error });
    } finally {
      setDeleting(false);
    }
  }

  const back = (
    <Link href="/admin/programmes" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Programmes
    </Link>
  );

  if (failed) {
    return (
      <>
        {back}
        <Card>
          <ErrorState title="This programme didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!programme) {
    return (
      <>
        {back}
        <PageLoader />
      </>
    );
  }

  return (
    <>
      {back}
      <PageHeader
        title={programme.title}
        description={`Web address: /programmes/${programme.slug}`}
        actions={
          isAdmin ? (
            <>
              <Button variant="danger-ghost" onClick={() => setConfirmingDelete(true)}>
                Delete
              </Button>
              <Button variant={programme.isPublished ? "secondary" : "primary"} loading={publishing} onClick={togglePublish}>
                {programme.isPublished ? "Unpublish" : "Publish"}
              </Button>
            </>
          ) : undefined
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {programme.isPublished ? (
          <Badge tone="success" dot>
            Published
          </Badge>
        ) : (
          <Badge dot>Draft</Badge>
        )}
        <span className="text-sm text-muted-foreground">
          {programme.levels.length} level{programme.levels.length === 1 ? "" : "s"}, {programme.courses.length} course
          {programme.courses.length === 1 ? "" : "s"}, {programme.cohorts.length} cohort{programme.cohorts.length === 1 ? "" : "s"}
        </span>
      </div>

      {!programme.isPublished && isAdmin && (
        <Alert tone="info" className="mb-6">
          This programme is a draft, so it isn&apos;t on the website yet. Add a summary, then publish it.
        </Alert>
      )}

      <TabBar label="Part of the programme">
        {PARTS.map((part) => (
          <Tab key={part.key} selected={tab === part.key} onClick={() => setTab(part.key)}>
            {part.label}
          </Tab>
        ))}
      </TabBar>

      {/* Hidden, not removed, so nothing typed is lost when switching */}
      <div hidden={tab !== "courses"}>
        <div className="space-y-6">
          <LevelsCard programme={programme} isAdmin={isAdmin} onChange={load} />
          <CoursesCard programme={programme} isAdmin={isAdmin} onChange={load} />
        </div>
      </div>
      <div hidden={tab !== "cohorts"}>
        <div className="space-y-6">
          <CohortsCard programme={programme} isAdmin={isAdmin} onChange={load} />
          <CoordinatorsCard programme={programme} isAdmin={isAdmin} onChange={load} />
        </div>
      </div>
      <div hidden={tab !== "about"} className="max-w-3xl">
        <AboutCard programme={programme} isAdmin={isAdmin} onSaved={load} />
      </div>
      <div hidden={tab !== "self-paced"} className="max-w-3xl">
        <SelfPacedCard programme={programme} isAdmin={isAdmin} onSaved={load} />
      </div>

      {confirmingDelete && (
        <Dialog open onClose={() => setConfirmingDelete(false)} title="Delete this programme?">
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Only empty programmes can be deleted. If it still has courses or cohorts, move or delete them first, or unpublish the
              programme instead.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setConfirmingDelete(false)}>
                Cancel
              </Button>
              <Button variant="secondary" className="text-danger" loading={deleting} onClick={remove}>
                Delete programme
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}

// ---------------------------------------------------------------- About

function AboutCard({ programme, isAdmin, onSaved }: { programme: ProgrammeDetail; isAdmin: boolean; onSaved: () => Promise<void> }) {
  const showError = useErrorDialog();
  const [title, setTitle] = useState(programme.title);
  const [slug, setSlug] = useState(programme.slug);
  const [summary, setSummary] = useState(programme.summary ?? "");
  const [duration, setDuration] = useState(programme.duration ?? "");
  const [certificateType, setCertificateType] = useState<CertificateType>(programme.certificateType);
  const [modes, setModes] = useState<LearningMode[]>(programme.learningModes?.length ? programme.learningModes : ["online"]);
  const [coverImage, setCoverImage] = useState(programme.coverImage ?? "");
  const [targetAudience, setTargetAudience] = useState(programme.targetAudience ?? "");
  const [entryRequirements, setEntryRequirements] = useState(programme.entryRequirements ?? "");
  const [outcomes, setOutcomes] = useState((programme.learningOutcomes ?? []).join("\n"));
  const [description, setDescription] = useState(programme.description ?? "");
  const [saving, setSaving] = useState(false);

  function toggleMode(mode: LearningMode) {
    setModes((current) => (current.includes(mode) ? current.filter((item) => item !== mode) : [...current, mode]));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await updateProgramme(programme._id, {
        title: title.trim(),
        slug: slug.trim(),
        summary: summary.trim(),
        duration: duration.trim(),
        certificateType,
        learningModes: modes,
        coverImage: coverImage.trim(),
        targetAudience: targetAudience.trim(),
        entryRequirements: entryRequirements.trim(),
        learningOutcomes: outcomes
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        description: description.trim(),
      });
      toast.success("Programme saved");
      await onSaved();
    } catch (error) {
      showError({ title: "The programme wasn't saved", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader
        title="About the programme"
        description={isAdmin ? "Shown on the programme's page on the website." : "Only admins can change these details."}
      />
      <form onSubmit={submit} className="mt-5">
        <fieldset disabled={!isAdmin || saving} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" htmlFor="about-title">
              <Input id="about-title" required value={title} onChange={(event) => setTitle(event.target.value)} />
            </Field>
            <Field label="Web address" htmlFor="about-slug">
              <Input id="about-slug" value={slug} onChange={(event) => setSlug(event.target.value.toLowerCase())} />
            </Field>
            <Field label="Duration" htmlFor="about-duration">
              <Input id="about-duration" placeholder="12 months" value={duration} onChange={(event) => setDuration(event.target.value)} />
            </Field>
            <Field label="Certificate" htmlFor="about-certificate">
              <SelectInput
                id="about-certificate"
                value={certificateType}
                onChange={(event) => setCertificateType(event.target.value as CertificateType)}
              >
                {(Object.keys(CERTIFICATE_TYPE_LABELS) as CertificateType[]).map((type) => (
                  <option key={type} value={type}>
                    {CERTIFICATE_TYPE_LABELS[type]}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>

          <Field label="Short summary" htmlFor="about-summary">
            <TextArea id="about-summary" rows={2} value={summary} onChange={(event) => setSummary(event.target.value)} />
          </Field>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-foreground">Learning modes</legend>
            <div className="flex flex-wrap gap-2">
              {ALL_LEARNING_MODES.map((mode) => (
                <label
                  key={mode}
                  className="flex cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm has-checked:border-primary has-checked:bg-primary-soft"
                >
                  <input type="checkbox" className="size-4" checked={modes.includes(mode)} onChange={() => toggleMode(mode)} />
                  {LEARNING_MODE_LABELS[mode]}
                </label>
              ))}
            </div>
          </fieldset>

          <Field label="Cover image address" htmlFor="about-cover">
            <Input id="about-cover" placeholder="https://..." value={coverImage} onChange={(event) => setCoverImage(event.target.value)} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Who it's for" htmlFor="about-audience">
              <TextArea id="about-audience" rows={3} value={targetAudience} onChange={(event) => setTargetAudience(event.target.value)} />
            </Field>
            <Field label="Entry requirements" htmlFor="about-requirements">
              <TextArea
                id="about-requirements"
                rows={3}
                value={entryRequirements}
                onChange={(event) => setEntryRequirements(event.target.value)}
              />
            </Field>
          </div>

          <Field label="What learners will be able to do (one per line)" htmlFor="about-outcomes">
            <TextArea id="about-outcomes" rows={4} value={outcomes} onChange={(event) => setOutcomes(event.target.value)} />
          </Field>

          <Field label="Full description (Markdown)" htmlFor="about-description">
            <TextArea id="about-description" rows={8} value={description} onChange={(event) => setDescription(event.target.value)} />
          </Field>
        </fieldset>

        {isAdmin && (
          <div className="mt-5 flex justify-end">
            <Button type="submit" loading={saving} disabled={!title.trim() || modes.length === 0}>
              Save details
            </Button>
          </div>
        )}
      </form>
    </Card>
  );
}

// ---------------------------------------------------------------- Levels

function LevelsCard({ programme, isAdmin, onChange }: { programme: ProgrammeDetail; isAdmin: boolean; onChange: () => Promise<void> }) {
  const showError = useErrorDialog();
  const levels = sortLevels(programme.levels ?? []);
  const [editing, setEditing] = useState<{ id: string; name: string; description: string } | null>(null);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [busy, setBusy] = useState(false);

  const courseCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const course of programme.courses) {
      if (course.programmeLevelId) counts.set(course.programmeLevelId, (counts.get(course.programmeLevelId) ?? 0) + 1);
    }
    return counts;
  }, [programme.courses]);

  async function run(action: () => Promise<unknown>, success: string, failure: string): Promise<boolean> {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      await onChange();
      return true;
    } catch (error) {
      showError({ title: failure, error });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function add(event: FormEvent) {
    event.preventDefault();
    const ok = await run(
      () => addProgrammeLevel(programme._id, { name: newName.trim(), description: newDescription.trim() || undefined }),
      "Level added",
      "The level wasn't added"
    );
    if (ok) {
      setNewName("");
      setNewDescription("");
    }
  }

  async function saveEdit() {
    if (!editing) return;
    const ok = await run(
      () => updateProgrammeLevel(programme._id, editing.id, { name: editing.name.trim(), description: editing.description.trim() }),
      "Level saved",
      "The level wasn't saved"
    );
    if (ok) setEditing(null);
  }

  function move(index: number, delta: number) {
    const next = [...levels];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    run(
      async () => {
        for (let position = 0; position < next.length; position++) {
          if (next[position].order !== position + 1) {
            await updateProgrammeLevel(programme._id, next[position]._id, { order: position + 1 });
          }
        }
      },
      "Order saved",
      "The new order wasn't saved"
    );
  }

  return (
    <Card>
      <CardHeader title="Levels" description="The stages of the programme, for example Level 1 and Level 2. Courses sit inside a level." />

      {levels.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No levels yet.{isAdmin ? " Add the first one below." : ""}</p>
      ) : (
        <ol className="mt-4 divide-y divide-border overflow-hidden rounded-lg border border-border">
          {levels.map((level, index) => (
            <li key={level._id} className="p-4">
              {editing?.id === level._id ? (
                <div className="space-y-3">
                  <Input
                    aria-label="Level name"
                    value={editing.name}
                    onChange={(event) => setEditing({ ...editing, name: event.target.value })}
                  />
                  <TextArea
                    aria-label="Level description"
                    rows={2}
                    value={editing.description}
                    onChange={(event) => setEditing({ ...editing, description: event.target.value })}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" loading={busy} disabled={!editing.name.trim()} onClick={saveEdit}>
                      Save
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">{level.name}</p>
                    {level.description && <p className="mt-0.5 text-sm text-muted-foreground">{level.description}</p>}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {courseCounts.get(level._id) ?? 0} course{(courseCounts.get(level._id) ?? 0) === 1 ? "" : "s"}
                    </p>
                  </div>
                  {isAdmin && (
                    <div className="flex shrink-0 flex-wrap gap-1">
                      <MoveButtons name={level.name} first={index === 0} last={index === levels.length - 1} disabled={busy} onMove={(delta) => move(index, delta)} />
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        onClick={() => setEditing({ id: level._id, name: level.name, description: level.description ?? "" })}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="danger-ghost"
                        disabled={busy}
                        onClick={() => run(() => deleteProgrammeLevel(programme._id, level._id), "Level deleted", "The level wasn't deleted")}
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
      )}

      {isAdmin && (
        <form onSubmit={add} className="mt-5 grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
          <Field label="New level" htmlFor="level-name">
            <Input id="level-name" placeholder={`Level ${levels.length + 1}`} value={newName} onChange={(event) => setNewName(event.target.value)} />
          </Field>
          <Field label="Description (optional)" htmlFor="level-description">
            <Input id="level-description" value={newDescription} onChange={(event) => setNewDescription(event.target.value)} />
          </Field>
          <Button type="submit" icon={<Plus />} loading={busy} disabled={!newName.trim()}>
            Add level
          </Button>
        </form>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------- Courses

function CoursesCard({ programme, isAdmin, onChange }: { programme: ProgrammeDetail; isAdmin: boolean; onChange: () => Promise<void> }) {
  const showError = useErrorDialog();
  const levels = sortLevels(programme.levels ?? []);
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  const levelIds = new Set(levels.map((level) => level._id));
  const groups = [
    ...levels.map((level) => ({
      key: level._id,
      title: level.name,
      courses: programme.courses.filter((course) => course.programmeLevelId === level._id),
    })),
    {
      key: "none",
      title: levels.length ? "Not in a level yet" : "Courses",
      courses: programme.courses.filter((course) => !course.programmeLevelId || !levelIds.has(course.programmeLevelId)),
    },
  ].filter((group) => group.courses.length > 0);

  async function place(course: ProgrammeCourse, programmeId: string | null, levelId: string | null, success: string) {
    setBusyId(course._id);
    try {
      await setCoursePlacement(course._id, { programmeId, programmeLevelId: levelId });
      toast.success(success);
      setConfirmRemoveId(null);
      await onChange();
    } catch (error) {
      showError({ title: "The course wasn't moved", error });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Card>
      <CardHeader
        title="Courses"
        description="Courses taught in this programme, grouped by level."
        action={
          isAdmin ? (
            <Button size="sm" variant="secondary" icon={<Plus />} onClick={() => setAdding(true)}>
              Add a course
            </Button>
          ) : undefined
        }
      />

      {groups.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          No courses in this programme yet.
          {isAdmin ? " Add an existing course, or create one on the Courses page and add it here." : ""}
        </p>
      ) : (
        <div className="mt-4 space-y-6">
          {groups.map((group) => (
            <section key={group.key} aria-label={group.title}>
              <h3 className="text-sm font-semibold text-foreground">{group.title}</h3>
              <ul className="mt-2 divide-y divide-border overflow-hidden rounded-lg border border-border">
                {group.courses.map((course) => (
                  <li key={course._id} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <Link href={`/admin/courses/${course._id}`} className="font-medium text-foreground hover:text-primary">
                        {course.title}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        {course.isPublished ? <Badge tone="success">Published</Badge> : <Badge>Draft</Badge>}
                        <span>{course.price > 0 ? formatMoney(course.price) : "Free"}</span>
                        <span>
                          {course.instructors?.length ? `Taught by ${course.instructors.map(personName).join(", ")}` : "No instructors yet"}
                        </span>
                      </div>
                    </div>

                    {confirmRemoveId === course._id ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm text-muted-foreground">Make it a standalone course?</span>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="text-danger"
                          loading={busyId === course._id}
                          onClick={() => place(course, null, null, "Removed from the programme")}
                        >
                          Remove
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setConfirmRemoveId(null)}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="flex shrink-0 items-center gap-2">
                        {levels.length > 0 && (
                          <div className="w-44">
                            <SelectInput
                              aria-label={`Level for ${course.title}`}
                              value={course.programmeLevelId && levelIds.has(course.programmeLevelId) ? course.programmeLevelId : ""}
                              disabled={busyId === course._id}
                              onChange={(event) => place(course, programme._id, event.target.value || null, "Course moved")}
                            >
                              <option value="">No level</option>
                              {levels.map((level) => (
                                <option key={level._id} value={level._id}>
                                  {level.name}
                                </option>
                              ))}
                            </SelectInput>
                          </div>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => setConfirmRemoveId(course._id)}>
                          Remove
                        </Button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {adding && (
        <AddCourseDialog
          programme={programme}
          onClose={() => setAdding(false)}
          onAdded={async () => {
            setAdding(false);
            await onChange();
          }}
        />
      )}
    </Card>
  );
}

function AddCourseDialog({
  programme,
  onClose,
  onAdded,
}: {
  programme: ProgrammeDetail;
  onClose: () => void;
  onAdded: () => Promise<void>;
}) {
  const showError = useErrorDialog();
  const levels = sortLevels(programme.levels ?? []);
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [levelId, setLevelId] = useState(levels[0]?._id ?? "");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const all = await getCourses();
      // Only standalone courses can be added; courses in another programme must be moved from there.
      setCourses(all.filter((course) => !(course as Course & { programmeId?: unknown }).programmeId));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = (courses ?? []).filter((course) => !query.trim() || course.title.toLowerCase().includes(query.trim().toLowerCase()));

  async function save() {
    setSaving(true);
    try {
      await setCoursePlacement(selectedId, { programmeId: programme._id, programmeLevelId: levelId || null });
      toast.success("Course added to the programme");
      await onAdded();
    } catch (error) {
      showError({ title: "The course wasn't added", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onClose={onClose} title="Add a course">
      <div className="space-y-4">
        {failed ? (
          <ErrorState title="Courses didn't load" onRetry={load} />
        ) : !courses ? (
          <PageLoader />
        ) : courses.length === 0 ? (
          <EmptyState
            title="No standalone courses"
            description="Every course is already in a programme. Create a new course on the Courses page, then add it here."
          />
        ) : (
          <>
            <Input
              type="search"
              aria-label="Search courses"
              placeholder="Search courses"
              icon={<Search />}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <ul className="max-h-72 space-y-2 overflow-y-auto">
              {visible.map((course) => (
                <li key={course._id}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-surface p-3 text-sm hover:border-border-strong has-checked:border-primary has-checked:bg-primary-soft">
                    <input
                      type="radio"
                      name="course"
                      className="size-4 shrink-0"
                      checked={selectedId === course._id}
                      onChange={() => setSelectedId(course._id)}
                    />
                    <span className="min-w-0 flex-1 truncate font-medium text-foreground">{course.title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{course.isPublished ? "Published" : "Draft"}</span>
                  </label>
                </li>
              ))}
              {visible.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">No courses match your search.</li>}
            </ul>
            {levels.length > 0 && (
              <Field label="Level" htmlFor="add-course-level">
                <SelectInput id="add-course-level" value={levelId} onChange={(event) => setLevelId(event.target.value)}>
                  <option value="">No level</option>
                  {levels.map((level) => (
                    <option key={level._id} value={level._id}>
                      {level.name}
                    </option>
                  ))}
                </SelectInput>
              </Field>
            )}
          </>
        )}
        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={saving} disabled={!selectedId} onClick={save}>
            Add course
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

// ---------------------------------------------------------------- Cohorts

function CohortsCard({ programme, isAdmin, onChange }: { programme: ProgrammeDetail; isAdmin: boolean; onChange: () => Promise<void> }) {
  const [dialog, setDialog] = useState<{ cohort: Cohort | null } | null>(null);
  const cohorts = [...programme.cohorts].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

  return (
    <Card>
      <CardHeader
        title="Cohorts"
        description="Each intake of learners, for example January 2027."
        action={
          <Button size="sm" variant="secondary" icon={<Plus />} onClick={() => setDialog({ cohort: null })}>
            New cohort
          </Button>
        }
      />

      {cohorts.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No cohorts yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-border overflow-hidden rounded-lg border border-border">
          {cohorts.map((cohort) => (
            <li key={cohort._id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-medium text-foreground">{cohort.name}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {formatDate(cohort.startDate)}
                  {cohort.endDate ? ` to ${formatDate(cohort.endDate)}` : ""}, {LEARNING_MODE_LABELS[cohort.mode] ?? cohort.mode}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Badge tone={COHORT_TONES[cohort.status] ?? "neutral"} dot>
                  {COHORT_STATUS_LABELS[cohort.status] ?? cohort.status}
                </Badge>
                <Button size="sm" variant="ghost" onClick={() => setDialog({ cohort })}>
                  Edit
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {dialog && (
        <CohortDialog
          cohort={dialog.cohort}
          programmes={[{ _id: programme._id, title: programme.title, learningModes: programme.learningModes }]}
          fixedProgrammeId={programme._id}
          canManageCoordinators={isAdmin}
          canDelete={isAdmin}
          onClose={() => setDialog(null)}
          onSaved={async () => {
            setDialog(null);
            await onChange();
          }}
          onDeleted={async () => {
            setDialog(null);
            await onChange();
          }}
        />
      )}
    </Card>
  );
}

// ---------------------------------------------------------------- Coordinators

function CoordinatorsCard({ programme, isAdmin, onChange }: { programme: ProgrammeDetail; isAdmin: boolean; onChange: () => Promise<void> }) {
  const [picking, setPicking] = useState(false);
  const coordinators = programme.coordinators ?? [];

  async function save(ids: string[]) {
    await setProgrammeCoordinators(programme._id, ids);
    toast.success("Coordinators saved");
    setPicking(false);
    await onChange();
  }

  return (
    <Card>
      <CardHeader
        title="Coordinators"
        description="They manage this programme's courses and cohorts, assign instructors and follow learners' progress."
        action={
          isAdmin ? (
            <Button size="sm" variant="secondary" onClick={() => setPicking(true)}>
              Choose coordinators
            </Button>
          ) : undefined
        }
      />
      {coordinators.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No coordinators yet.</p>
      ) : (
        <ul className="mt-4 flex flex-wrap gap-2">
          {coordinators.map((person) => (
            <li key={typeof person === "string" ? person : person._id}>
              <Badge>{personName(person)}</Badge>
            </li>
          ))}
        </ul>
      )}

      {picking && (
        <PeoplePicker
          role={ROLES.COORDINATOR}
          title="Programme coordinators"
          description="Only people with the Coordinator role are listed. Give someone the role on the People page."
          initialIds={coordinators.map((person) => (typeof person === "string" ? person : person._id))}
          onClose={() => setPicking(false)}
          onSave={save}
        />
      )}
    </Card>
  );
}

// ---------------------------------------------------------------- Self-paced option

function SelfPacedCard({ programme, isAdmin, onSaved }: { programme: ProgrammeDetail; isAdmin: boolean; onSaved: () => Promise<void> }) {
  const showError = useErrorDialog();
  const [open, setOpen] = useState(Boolean(programme.selfPacedOpen));
  const [price, setPrice] = useState(String(programme.selfPacedPrice ?? 0));
  const [months, setMonths] = useState(String(programme.accessMonths ?? 12));
  const [renewal, setRenewal] = useState(String(programme.renewalPrice ?? 0));
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await updateProgramme(programme._id, {
        selfPacedOpen: open,
        selfPacedPrice: Math.max(0, Number(price) || 0),
        accessMonths: Math.min(60, Math.max(1, Number.parseInt(months, 10) || 12)),
        renewalPrice: Math.max(0, Number(renewal) || 0),
      });
      toast.success("Self-paced settings saved");
      await onSaved();
    } catch (error) {
      showError({ title: "The self-paced settings weren't saved", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader
        title="Self-paced learning"
        description="Let people pay once and learn the whole programme on their own, without applying to a cohort."
      />
      <form onSubmit={save} className="mt-5">
        <fieldset disabled={!isAdmin || saving} className="space-y-4">
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" className="mt-0.5 size-4" checked={open} onChange={(event) => setOpen(event.target.checked)} />
            <span>
              <span className="block font-medium text-foreground">Open for self-paced learning</span>
              <span className="block text-muted-foreground">Shows a Start self-paced button on the programme&apos;s page.</span>
            </span>
          </label>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Price in naira (0 for free)" htmlFor="selfpaced-price">
              <Input id="selfpaced-price" type="number" min={0} value={price} onChange={(event) => setPrice(event.target.value)} />
            </Field>
            <Field label="Access period (months)" htmlFor="selfpaced-months">
              <Input id="selfpaced-months" type="number" min={1} max={60} value={months} onChange={(event) => setMonths(event.target.value)} />
            </Field>
            <Field label="Renewal price (0 for none)" htmlFor="selfpaced-renewal">
              <Input id="selfpaced-renewal" type="number" min={0} value={renewal} onChange={(event) => setRenewal(event.target.value)} />
            </Field>
          </div>
          <p className="text-xs text-muted-foreground">
            {Number(price) > 0 ? `${formatMoney(Number(price))} for ${months || 12} months of access.` : "Free self-paced access."}{" "}
            {Number(renewal) > 0 ? `Learners can renew for ${formatMoney(Number(renewal))} in the last 30 days or after access ends.` : "Renewal is off."}
          </p>
        </fieldset>
        {isAdmin && (
          <div className="mt-5 flex justify-end">
            <Button type="submit" loading={saving}>
              Save self-paced settings
            </Button>
          </div>
        )}
      </form>
    </Card>
  );
}
