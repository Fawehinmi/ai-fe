# AI-BBI - Phase 1, frontend script 3b: course builder
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root "app")) -or -not (Test-Path -LiteralPath (Join-Path $root "package.json"))) { throw "Run this from your FRONTEND project root (the folder with the app folder and package.json)." }
if (-not (Test-Path -LiteralPath (Join-Path $root "components/ui/SelectInput.tsx"))) { throw "Run the earlier Phase 1 frontend scripts first." }
$utf8 = New-Object System.Text.UTF8Encoding $false
function Write-ProjectFile([string]$RelativePath, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($full)) | Out-Null
  [System.IO.File]::WriteAllText($full, ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  wrote $RelativePath"
}
Write-Host "Phase 1 frontend 3b: course builder"

Write-ProjectFile "app/admin/courses/[courseId]/page.tsx" @'
"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Alert,
  Badge,
  Button,
  ButtonLink,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  Field,
  Input,
  PageHeader,
  PageLoader,
  useErrorDialog,
} from "@/components/ui";
import { Dialog } from "@/components/ui/Dialog";
import { BookOpen, ChevronLeft, Plus, Search } from "@/components/ui/icons";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import { PeoplePicker } from "@/components/admin/PeoplePicker";
import { personName } from "@/lib/api/cohorts";
import {
  courseProgramme,
  courseProgrammeLevelName,
  deleteCourse,
  difficultyName,
  getCourse,
  setCourseInstructors,
  setCoursePlacement,
  toggleCoursePublish,
  updateCourse,
  uploadCourseThumbnail,
  type Course,
} from "@/lib/api/courses";
import { deleteLesson, getLessons, reorderLessons, type Lesson } from "@/lib/api/lessons";
import { listProgrammes, type ProgrammeListItem } from "@/lib/api/programmes";
import { createSection, deleteSection, getSections, reorderSections, updateSection, type Section } from "@/lib/api/sections";
import { getStudentLevels, getStudentSkills, type Skill } from "@/lib/api/student";
import { ROLES } from "@/lib/roles";
import { formatMoney } from "@/lib/utils";

type Module = Section & { lessons: Lesson[] };

const CONTENT_LABELS: Record<string, string> = { video: "Video", text: "Reading", file: "File" };

function idsOf(items?: ({ _id: string } | string)[]): string[] {
  return (items ?? []).map((item) => (typeof item === "string" ? item : item._id));
}

export default function CourseBuilderPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const showError = useErrorDialog();

  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const loadCourse = useCallback(async () => {
    setCourse(await getCourse(courseId));
  }, [courseId]);

  const loadModules = useCallback(async () => {
    const sections = [...(await getSections(courseId))].sort((a, b) => a.order - b.order);
    const lessons = await Promise.all(sections.map((section) => getLessons(section._id)));
    setModules(sections.map((section, index) => ({ ...section, lessons: [...lessons[index]].sort((a, b) => a.order - b.order) })));
  }, [courseId]);

  const load = useCallback(async () => {
    try {
      await Promise.all([loadCourse(), loadModules()]);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [loadCourse, loadModules]);

  useEffect(() => {
    load();
  }, [load]);

  const back = (
    <Link href="/admin/courses" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Courses
    </Link>
  );

  if (failed) {
    return (
      <>
        {back}
        <Card>
          <ErrorState title="This course didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!course || !modules) {
    return (
      <>
        {back}
        <PageLoader />
      </>
    );
  }

  const access = course.viewerAccess ?? "instructor";
  const canManage = access === "admin" || access === "coordinator";
  const isAdmin = access === "admin";
  const programme = courseProgramme(course);
  const levelName = courseProgrammeLevelName(course);

  async function togglePublish() {
    if (!course) return;
    setPublishing(true);
    try {
      const updated = await toggleCoursePublish(course._id);
      setCourse(updated);
      toast.success(updated.isPublished ? "Course published" : "Course moved back to draft");
    } catch (error) {
      showError({ title: "The course's status wasn't changed", error });
    } finally {
      setPublishing(false);
    }
  }

  return (
    <>
      {back}
      <PageHeader
        title={course.title}
        description={programme ? `${programme.title}${levelName ? `, ${levelName}` : ""}` : "Standalone course"}
        actions={
          <>
            <ButtonLink href={`/courses/${course._id}`} variant="secondary">
              View as learner
            </ButtonLink>
            {canManage && (
              <Button variant={course.isPublished ? "secondary" : "primary"} loading={publishing} onClick={togglePublish}>
                {course.isPublished ? "Unpublish" : "Publish"}
              </Button>
            )}
          </>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {course.isPublished ? (
          <Badge tone="success" dot>
            Published
          </Badge>
        ) : (
          <Badge dot>Draft</Badge>
        )}
        <Badge>{course.price > 0 ? formatMoney(course.price) : "Free"}</Badge>
        {difficultyName(course) && <Badge>{difficultyName(course)}</Badge>}
      </div>

      {!canManage && (
        <Alert tone="info" className="mb-6">
          You can build this course&apos;s modules and lessons. An admin or the programme&apos;s coordinator sets the price and publishes
          it.
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <ModulesPanel courseId={course._id} modules={modules} onChange={loadModules} />
        <div className="space-y-6">
          <DetailsCard key={course._id} course={course} canManage={canManage} onSaved={setCourse} />
          <PlacementCard course={course} canManage={canManage} isAdmin={isAdmin} onChanged={loadCourse} />
          <InstructorsCard course={course} canManage={canManage} onChanged={loadCourse} />
          {isAdmin && <DeleteCard course={course} />}
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Modules and lessons

function ModulesPanel({ courseId, modules, onChange }: { courseId: string; modules: Module[]; onChange: () => Promise<void> }) {
  const showError = useErrorDialog();
  const [dialog, setDialog] = useState<{ module: Section | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmLessonId, setConfirmLessonId] = useState<string | null>(null);

  const nextWeek = useMemo(() => Math.max(0, ...modules.map((module) => module.weekNumber ?? 0)) + 1, [modules]);

  async function run(action: () => Promise<unknown>, success: string, failure: string) {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      await onChange();
    } catch (error) {
      showError({ title: failure, error });
    } finally {
      setBusy(false);
    }
  }

  function moveModule(index: number, delta: number) {
    const next = [...modules];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    run(
      () => reorderSections(courseId, next.map((module, position) => ({ id: module._id, order: position + 1 }))),
      "Order saved",
      "The new order wasn't saved"
    );
  }

  function moveLesson(module: Module, index: number, delta: number) {
    const next = [...module.lessons];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    run(
      () => reorderLessons(module._id, next.map((lesson, position) => ({ id: lesson._id, order: position + 1 }))),
      "Order saved",
      "The new order wasn't saved"
    );
  }

  return (
    <section aria-label="Modules" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Modules</h2>
          <p className="text-sm text-muted-foreground">Usually one module per teaching week.</p>
        </div>
        <Button size="sm" icon={<Plus />} onClick={() => setDialog({ module: null })}>
          Add module
        </Button>
      </div>

      {modules.length === 0 ? (
        <Card>
          <EmptyState
            icon={<BookOpen className="size-5" />}
            title="No modules yet"
            description="Add a module for each week, then add lessons, quizzes and files to it."
            action={
              <Button icon={<Plus />} onClick={() => setDialog({ module: null })}>
                Add module
              </Button>
            }
          />
        </Card>
      ) : (
        modules.map((module, moduleIndex) => (
          <Card key={module._id} padding="none">
            <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {module.weekNumber ? <Badge tone="primary">Week {module.weekNumber}</Badge> : null}
                  <h3 className="font-semibold text-foreground">{module.title}</h3>
                </div>
                {module.description && <p className="mt-1 text-sm text-muted-foreground">{module.description}</p>}
              </div>
              <div className="flex shrink-0 flex-wrap gap-1">
                <Button size="sm" variant="ghost" disabled={busy || moduleIndex === 0} onClick={() => moveModule(moduleIndex, -1)}>
                  Move up
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy || moduleIndex === modules.length - 1}
                  onClick={() => moveModule(moduleIndex, 1)}
                >
                  Move down
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDialog({ module })}>
                  Edit
                </Button>
              </div>
            </div>

            {module.lessons.length === 0 ? (
              <p className="px-5 py-4 text-sm text-muted-foreground">No lessons in this module yet.</p>
            ) : (
              <ol className="divide-y divide-border">
                {module.lessons.map((lesson, lessonIndex) => (
                  <li key={lesson._id} className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <Link href={`/admin/lessons/${lesson._id}`} className="font-medium text-foreground hover:text-primary">
                        {lesson.title}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{CONTENT_LABELS[lesson.contentType] ?? lesson.contentType}</span>
                        {lesson.estimatedDuration ? <span>{lesson.estimatedDuration} min</span> : null}
                        {lesson.isPublished ? <Badge tone="success">Published</Badge> : <Badge>Draft</Badge>}
                        {lesson.isFree && <Badge tone="primary">Free preview</Badge>}
                        {lesson.assessmentId && <Badge>Quiz</Badge>}
                      </div>
                    </div>
                    {confirmLessonId === lesson._id ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm text-muted-foreground">Delete this lesson and its quiz?</span>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="text-danger"
                          loading={busy}
                          onClick={() => run(() => deleteLesson(lesson._id), "Lesson deleted", "The lesson wasn't deleted").then(() => setConfirmLessonId(null))}
                        >
                          Delete
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setConfirmLessonId(null)}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="flex shrink-0 flex-wrap gap-1">
                        <Button size="sm" variant="ghost" disabled={busy || lessonIndex === 0} onClick={() => moveLesson(module, lessonIndex, -1)}>
                          Up
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busy || lessonIndex === module.lessons.length - 1}
                          onClick={() => moveLesson(module, lessonIndex, 1)}
                        >
                          Down
                        </Button>
                        <Button size="sm" variant="ghost" className="text-danger" onClick={() => setConfirmLessonId(lesson._id)}>
                          Delete
                        </Button>
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            )}

            <div className="border-t border-border px-5 py-3">
              <ButtonLink href={`/admin/courses/${courseId}/sections/${module._id}/lessons/new`} variant="ghost" size="sm" icon={<Plus />}>
                Add lesson
              </ButtonLink>
            </div>
          </Card>
        ))
      )}

      {dialog && (
        <ModuleDialog
          courseId={courseId}
          module={dialog.module}
          suggestedWeek={nextWeek}
          nextOrder={modules.length + 1}
          onClose={() => setDialog(null)}
          onSaved={async () => {
            setDialog(null);
            await onChange();
          }}
        />
      )}
    </section>
  );
}

function ModuleDialog({
  courseId,
  module,
  suggestedWeek,
  nextOrder,
  onClose,
  onSaved,
}: {
  courseId: string;
  module: Section | null;
  suggestedWeek: number;
  nextOrder: number;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const showError = useErrorDialog();
  const [title, setTitle] = useState(module?.title ?? "");
  const [week, setWeek] = useState(module ? (module.weekNumber ? String(module.weekNumber) : "") : String(suggestedWeek));
  const [description, setDescription] = useState(module?.description ?? "");
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        weekNumber: week ? Number.parseInt(week, 10) : null,
      };
      if (module) await updateSection(module._id, payload);
      else await createSection(courseId, { ...payload, order: nextOrder });
      toast.success(module ? "Module saved" : "Module added");
      await onSaved();
    } catch (error) {
      showError({ title: module ? "The module wasn't saved" : "The module wasn't added", error });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!module) return;
    setDeleting(true);
    try {
      await deleteSection(module._id);
      toast.success("Module deleted");
      await onSaved();
    } catch (error) {
      setConfirmingDelete(false);
      showError({ title: "The module wasn't deleted", error });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Dialog open onClose={onClose} title={module ? "Edit module" : "Add module"}>
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
          <Field label="Title" htmlFor="module-title">
            <Input id="module-title" required placeholder="Getting started with Python" value={title} onChange={(event) => setTitle(event.target.value)} />
          </Field>
          <Field label="Week" htmlFor="module-week">
            <Input id="module-week" type="number" min={1} placeholder="None" value={week} onChange={(event) => setWeek(event.target.value)} />
          </Field>
        </div>
        <Field label="What this module covers (optional)" htmlFor="module-description">
          <TextArea id="module-description" rows={3} value={description} onChange={(event) => setDescription(event.target.value)} />
        </Field>

        {module && (
          <div className="border-t border-border pt-4">
            {confirmingDelete ? (
              <div className="space-y-3 rounded-md bg-danger-soft p-4">
                <p className="text-sm text-foreground">
                  Delete this module? Its lessons, their quizzes and learners&apos; quiz attempts are deleted too.
                </p>
                <div className="flex gap-2">
                  <Button type="button" size="sm" variant="secondary" className="text-danger" loading={deleting} onClick={remove}>
                    Delete module
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setConfirmingDelete(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button type="button" size="sm" variant="ghost" className="text-danger" onClick={() => setConfirmingDelete(true)}>
                Delete module
              </Button>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} disabled={!title.trim()}>
            {module ? "Save module" : "Add module"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

// ---------------------------------------------------------------- Course details

function DetailsCard({ course, canManage, onSaved }: { course: Course; canManage: boolean; onSaved: (course: Course) => void }) {
  const showError = useErrorDialog();
  const currentLevelId = typeof course.levelId === "string" ? course.levelId : (course.levelId?._id ?? "");
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description ?? "");
  const [levelId, setLevelId] = useState(currentLevelId);
  const [price, setPrice] = useState(String(course.price ?? 0));
  const [required, setRequired] = useState(idsOf(course.requiredSkills));
  const [granted, setGranted] = useState(idsOf(course.grantedSkills));
  const [difficulties, setDifficulties] = useState<{ _id: string; name: string }[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [picking, setPicking] = useState<"required" | "granted" | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  useEffect(() => {
    getStudentLevels()
      .then(setDifficulties)
      .catch(() => undefined);
    getStudentSkills()
      .then(setSkills)
      .catch(() => undefined);
  }, []);

  const skillName = (id: string) => skills.find((skill) => skill._id === id)?.name ?? "Skill";
  const difficultyOptions = difficulties.some((item) => item._id === currentLevelId) || !currentLevelId
    ? difficulties
    : [{ _id: currentLevelId, name: difficultyName(course) ?? "Current difficulty" }, ...difficulties];

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const updated = await updateCourse(course._id, {
        title: title.trim(),
        description: description.trim(),
        levelId,
        requiredSkills: required,
        grantedSkills: granted,
        ...(canManage ? { price: Math.max(0, Number(price) || 0) } : {}),
      });
      onSaved(updated);
      toast.success("Course details saved");
    } catch (error) {
      showError({ title: "The course details weren't saved", error });
    } finally {
      setSaving(false);
    }
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadProgress(0);
    try {
      const updated = await uploadCourseThumbnail(course._id, file, setUploadProgress);
      onSaved(updated);
      toast.success("Thumbnail uploaded");
    } catch (error) {
      showError({ title: "The thumbnail didn't upload", error });
    } finally {
      setUploadProgress(null);
    }
  }

  return (
    <Card>
      <CardHeader title="Course details" />
      <form onSubmit={save} className="mt-4 space-y-4">
        <Field label="Title" htmlFor="details-title">
          <Input id="details-title" required value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <Field label="Description" htmlFor="details-description">
          <TextArea id="details-description" rows={4} value={description} onChange={(event) => setDescription(event.target.value)} />
        </Field>
        <Field label="Difficulty" htmlFor="details-difficulty">
          <SelectInput id="details-difficulty" value={levelId} onChange={(event) => setLevelId(event.target.value)}>
            {difficultyOptions.map((difficulty) => (
              <option key={difficulty._id} value={difficulty._id}>
                {difficulty.name}
              </option>
            ))}
          </SelectInput>
        </Field>
        {canManage ? (
          <Field label="Price in naira (0 for free)" htmlFor="details-price">
            <Input id="details-price" type="number" min={0} value={price} onChange={(event) => setPrice(event.target.value)} />
          </Field>
        ) : (
          <p className="text-sm text-muted-foreground">Price: {course.price > 0 ? formatMoney(course.price) : "Free"}</p>
        )}

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Skills needed first</p>
          <p className="text-xs text-muted-foreground">Learners need these to enrol on their own. Programme students are not blocked.</p>
          <div className="flex flex-wrap gap-1.5">
            {required.length ? required.map((id) => <Badge key={id}>{skillName(id)}</Badge>) : <span className="text-sm text-muted-foreground">None</span>}
          </div>
          <Button type="button" size="sm" variant="ghost" onClick={() => setPicking("required")}>
            Choose skills needed
          </Button>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Skills learners gain</p>
          <div className="flex flex-wrap gap-1.5">
            {granted.length ? (
              granted.map((id) => (
                <Badge key={id} tone="success">
                  {skillName(id)}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-muted-foreground">None</span>
            )}
          </div>
          <Button type="button" size="sm" variant="ghost" onClick={() => setPicking("granted")}>
            Choose skills gained
          </Button>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Thumbnail</p>
          {course.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={course.thumbnail} alt="" className="aspect-video w-full rounded-md border border-border object-cover" />
          ) : (
            <p className="text-sm text-muted-foreground">No thumbnail yet.</p>
          )}
          {uploadProgress !== null ? (
            <p className="text-sm text-muted-foreground">Uploading {uploadProgress}%</p>
          ) : (
            <label className="inline-flex h-8 cursor-pointer items-center rounded-md px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
              <input type="file" accept="image/*" className="sr-only" onChange={upload} />
              {course.thumbnail ? "Replace image" : "Upload image"}
            </label>
          )}
        </div>

        <Button type="submit" fullWidth loading={saving} disabled={!title.trim() || !levelId}>
          Save details
        </Button>
      </form>

      {picking && (
        <SkillsDialog
          title={picking === "required" ? "Skills needed first" : "Skills learners gain"}
          skills={skills}
          selected={picking === "required" ? required : granted}
          onClose={() => setPicking(null)}
          onApply={(ids) => {
            if (picking === "required") setRequired(ids);
            else setGranted(ids);
            setPicking(null);
          }}
        />
      )}
    </Card>
  );
}

function SkillsDialog({
  title,
  skills,
  selected,
  onClose,
  onApply,
}: {
  title: string;
  skills: Skill[];
  selected: string[];
  onClose: () => void;
  onApply: (ids: string[]) => void;
}) {
  const [chosen, setChosen] = useState<string[]>(selected);
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const term = query.trim().toLowerCase();
    const map = new Map<string, Skill[]>();
    for (const skill of skills) {
      if (term && !skill.name.toLowerCase().includes(term)) continue;
      const group = skill.category || "General";
      map.set(group, [...(map.get(group) ?? []), skill]);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [skills, query]);

  function toggle(id: string) {
    setChosen((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  return (
    <Dialog open onClose={onClose} title={title}>
      <div className="space-y-4">
        <Input
          type="search"
          aria-label="Search skills"
          placeholder="Search skills"
          icon={<Search />}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="max-h-80 space-y-4 overflow-y-auto">
          {groups.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No skills match.</p>}
          {groups.map(([group, list]) => (
            <fieldset key={group}>
              <legend className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">{group}</legend>
              <div className="space-y-1.5">
                {list.map((skill) => (
                  <label
                    key={skill._id}
                    className="flex cursor-pointer items-center gap-3 rounded-md border border-border bg-surface px-3 py-2 text-sm hover:border-border-strong has-checked:border-primary has-checked:bg-primary-soft"
                  >
                    <input type="checkbox" className="size-4" checked={chosen.includes(skill._id)} onChange={() => toggle(skill._id)} />
                    <span className="text-foreground">{skill.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          <span className="text-sm text-muted-foreground">{chosen.length} selected</span>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={() => onApply(chosen)}>Apply</Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Changes are saved when you press Save details.</p>
      </div>
    </Dialog>
  );
}

// ---------------------------------------------------------------- Programme placement

function PlacementCard({
  course,
  canManage,
  isAdmin,
  onChanged,
}: {
  course: Course;
  canManage: boolean;
  isAdmin: boolean;
  onChanged: () => Promise<void>;
}) {
  const router = useRouter();
  const showError = useErrorDialog();
  const current = courseProgramme(course);
  const [programmes, setProgrammes] = useState<ProgrammeListItem[] | null>(null);
  const [programmeId, setProgrammeId] = useState(current?._id ?? "");
  const [levelId, setLevelId] = useState(course.programmeLevelId ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (canManage) {
      listProgrammes()
        .then(setProgrammes)
        .catch(() => setProgrammes([]));
    }
  }, [canManage]);

  const selected = programmes?.find((item) => item._id === programmeId);
  const levels = [...(selected?.levels ?? (programmeId === current?._id ? current?.levels : []) ?? [])].sort((a, b) => a.order - b.order);
  const changed = programmeId !== (current?._id ?? "") || levelId !== (course.programmeLevelId ?? "");

  async function save() {
    setSaving(true);
    try {
      await setCoursePlacement(course._id, {
        programmeId: programmeId || null,
        programmeLevelId: programmeId && levelId ? levelId : null,
      });
      toast.success(programmeId ? "Course placed in the programme" : "Course is now standalone");
      // A coordinator who makes the course standalone no longer manages it
      if (!isAdmin && !programmeId) router.push("/admin/courses");
      else await onChanged();
    } catch (error) {
      showError({ title: "The course wasn't moved", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader title="Programme" />
      {!canManage ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {current ? `${current.title}${courseProgrammeLevelName(course) ? `, ${courseProgrammeLevelName(course)}` : ""}` : "Standalone course"}
        </p>
      ) : !programmes ? (
        <p className="mt-3 text-sm text-muted-foreground">Loading programmes</p>
      ) : (
        <div className="mt-4 space-y-4">
          <Field label="Programme" htmlFor="placement-programme">
            <SelectInput
              id="placement-programme"
              value={programmeId}
              onChange={(event) => {
                setProgrammeId(event.target.value);
                setLevelId("");
              }}
            >
              <option value="">Standalone course</option>
              {programmes.map((programme) => (
                <option key={programme._id} value={programme._id}>
                  {programme.title}
                </option>
              ))}
            </SelectInput>
          </Field>
          {programmeId && levels.length > 0 && (
            <Field label="Level" htmlFor="placement-level">
              <SelectInput id="placement-level" value={levelId} onChange={(event) => setLevelId(event.target.value)}>
                <option value="">No level</option>
                {levels.map((level) => (
                  <option key={level._id} value={level._id}>
                    {level.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
          )}
          <Button fullWidth variant="secondary" loading={saving} disabled={!changed} onClick={save}>
            Save placement
          </Button>
        </div>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------- Instructors

function InstructorsCard({ course, canManage, onChanged }: { course: Course; canManage: boolean; onChanged: () => Promise<void> }) {
  const [picking, setPicking] = useState(false);
  const instructors = course.instructors ?? [];

  async function save(ids: string[]) {
    await setCourseInstructors(course._id, ids);
    toast.success("Instructors saved");
    setPicking(false);
    await onChanged();
  }

  return (
    <Card>
      <CardHeader title="Instructors" />
      {instructors.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No instructors yet.</p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {instructors.map((person) => (
            <li key={typeof person === "string" ? person : person._id} className="text-sm text-foreground">
              {personName(person)}
            </li>
          ))}
        </ul>
      )}
      {canManage && (
        <Button className="mt-4" fullWidth variant="secondary" onClick={() => setPicking(true)}>
          Choose instructors
        </Button>
      )}
      {picking && (
        <PeoplePicker
          role={ROLES.INSTRUCTOR}
          title="Course instructors"
          description="Instructors can build this course's content and, later, grade its learners."
          initialIds={idsOf(instructors as ({ _id: string } | string)[])}
          onClose={() => setPicking(false)}
          onSave={save}
        />
      )}
    </Card>
  );
}

// ---------------------------------------------------------------- Delete

function DeleteCard({ course }: { course: Course }) {
  const router = useRouter();
  const showError = useErrorDialog();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function remove() {
    setDeleting(true);
    try {
      await deleteCourse(course._id);
      toast.success("Course deleted");
      router.push("/admin/courses");
    } catch (error) {
      setConfirming(false);
      showError({ title: "The course wasn't deleted", error });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Card>
      <CardHeader title="Delete course" />
      <p className="mt-3 text-sm text-muted-foreground">
        Deletes the course with all its modules, lessons and quizzes. Courses with enrolled learners can&apos;t be deleted; unpublish
        them instead.
      </p>
      {confirming ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" className="text-danger" loading={deleting} onClick={remove}>
            Yes, delete it
          </Button>
          <Button variant="ghost" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </div>
      ) : (
        <Button className="mt-4" variant="ghost" fullWidth onClick={() => setConfirming(true)}>
          <span className="text-danger">Delete course</span>
        </Button>
      )}
    </Card>
  );
}
'@

Write-Host ""
Write-Host "Done. Phase 1 is complete. Restart with: npm run dev"