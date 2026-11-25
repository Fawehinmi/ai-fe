"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CourseThumb } from "@/components/courses/CourseThumb";
import {
  Alert,
  Badge,
  Button,
  ButtonLink,
  Card,
  Chip,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  IconButton,
  Input,
  PageHeader,
  PageLoader,
  Select,
  Switch,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Textarea,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { BookOpen, Check, ChevronRight, Layers, Pencil, Plus, Search, Trash } from "@/components/ui/icons";
import { createCourse, deleteCourse, getCourses, toggleCoursePublish, updateCourse, type Course, type CreateCoursePayload } from "@/lib/api/courses";
import { getLevels, type LearnerLevel } from "@/lib/api/learner-levels";
import { getSkills, type Skill } from "@/lib/api/skills";
import { siteConfig } from "@/lib/site-config";
import { formatPrice, plural, refField, refId } from "@/lib/utils";

interface CourseForm {
  levelId: string;
  title: string;
  description: string;
  thumbnail: string;
  order: string;
  price: string;
  requiredSkills: string[];
  grantedSkills: string[];
}

function emptyForm(levelId: string, order: number): CourseForm {
  return { levelId, title: "", description: "", thumbnail: "", order: String(order), price: "0", requiredSkills: [], grantedSkills: [] };
}

const byOrder = (list: Course[]) => [...list].sort((a, b) => a.order - b.order);

export default function AdminCoursesPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <CoursesContent />
    </Suspense>
  );
}

function CoursesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const confirm = useConfirm();
  const showError = useErrorDialog();

  const [courses, setCourses] = useState<Course[] | null>(null);
  const [levels, setLevels] = useState<LearnerLevel[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [failed, setFailed] = useState(false);
  const [levelFilter, setLevelFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [form, setForm] = useState<CourseForm>(emptyForm("", 1));
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [courseList, levelList, skillList] = await Promise.all([getCourses(), getLevels(), getSkills().catch(() => [] as Skill[])]);
      setCourses(byOrder(courseList));
      setLevels([...levelList].sort((a, b) => a.order - b.order));
      setSkills([...skillList].sort((a, b) => a.name.localeCompare(b.name)));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const activeLevels = levels.filter((level) => level.isActive);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm(activeLevels[0]?._id ?? "", (courses?.length ?? 0) + 1));
    setEditorOpen(true);
  }

  // "New course" on the overview page links here with ?new=1
  const wantsNew = searchParams.get("new") === "1";
  useEffect(() => {
    if (wantsNew && courses) {
      openCreate();
      router.replace("/admin/courses");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsNew, courses]);

  function openEdit(course: Course) {
    setEditing(course);
    setForm({
      levelId: refId(course.levelId),
      title: course.title,
      description: course.description ?? "",
      thumbnail: course.thumbnail ?? "",
      order: String(course.order),
      price: String(course.price ?? 0),
      requiredSkills: (course.requiredSkills ?? []).map(refId).filter(Boolean),
      grantedSkills: (course.grantedSkills ?? []).map(refId).filter(Boolean),
    });
    setEditorOpen(true);
  }

  function levelName(course: Course) {
    return refField(course.levelId, "name") ?? levels.find((level) => level._id === refId(course.levelId))?.name ?? "No level";
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!form.levelId) {
      showError({ title: "Choose a level", message: "Every course needs a level. Create one on the Levels page first." });
      return;
    }
    setSaving(true);
    const payload: CreateCoursePayload = {
      levelId: form.levelId,
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      thumbnail: form.thumbnail.trim() || undefined,
      order: parseInt(form.order, 10) || 1,
      price: Math.max(0, parseFloat(form.price) || 0),
      requiredSkills: form.requiredSkills,
      grantedSkills: form.grantedSkills,
    };
    try {
      if (editing) {
        const updated = await updateCourse(editing._id, payload);
        setCourses((current) => byOrder((current ?? []).map((course) => (course._id === updated._id ? updated : course))));
        toast.success("Course saved");
      } else {
        const created = await createCourse(payload);
        setCourses((current) => byOrder([...(current ?? []), created]));
        toast.success("Course created");
      }
      setEditorOpen(false);
    } catch (error) {
      showError({ title: editing ? "The course wasn't saved" : "The course wasn't created", error });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(course: Course) {
    if (course.isPublished) {
      const confirmed = await confirm({
        title: `Unpublish ${course.title}?`,
        description: "Learners won't be able to find or enroll in it until you publish it again.",
        confirmLabel: "Unpublish",
      });
      if (!confirmed) return;
    }
    setBusyId(course._id);
    try {
      const updated = await toggleCoursePublish(course._id);
      setCourses((current) => (current ?? []).map((item) => (item._id === updated._id ? updated : item)));
      toast.success(updated.isPublished ? "Course published" : "Course unpublished");
    } catch (error) {
      showError({ title: course.isPublished ? "The course wasn't unpublished" : "The course wasn't published", error });
    } finally {
      setBusyId(null);
    }
  }

  async function remove(course: Course) {
    const confirmed = await confirm({
      title: `Delete ${course.title}?`,
      description: "Its sections, lessons and quizzes are deleted too. This can't be undone.",
      confirmLabel: "Delete course",
      tone: "danger",
    });
    if (!confirmed) return;
    setBusyId(course._id);
    try {
      await deleteCourse(course._id);
      setCourses((current) => (current ?? []).filter((item) => item._id !== course._id));
      toast.success("Course deleted");
    } catch (error) {
      showError({ title: "The course wasn't deleted", error });
    } finally {
      setBusyId(null);
    }
  }

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (courses ?? []).filter((course) => {
      if (levelFilter !== "all" && refId(course.levelId) !== levelFilter) return false;
      return !term || course.title.toLowerCase().includes(term);
    });
  }, [courses, levelFilter, query]);

  return (
    <>
      <PageHeader
        title="Courses"
        description="Create courses, set their prerequisites and build their lessons."
        actions={
          <Button icon={<Plus />} onClick={openCreate}>
            New course
          </Button>
        }
      />

      {failed ? (
        <Card>
          <ErrorState
            title="Courses didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      ) : !courses ? (
        <PageLoader />
      ) : courses.length === 0 ? (
        <Card>
          <EmptyState
            icon={<BookOpen className="size-5" />}
            title="No courses yet"
            description="Create your first course, then add sections and lessons in the course builder."
            action={
              <Button icon={<Plus />} onClick={openCreate}>
                New course
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <Input
                type="search"
                aria-label="Search courses"
                placeholder="Search courses"
                icon={<Search />}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <Select aria-label="Filter by level" value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)} wrapperClassName="sm:w-52">
              <option value="all">All levels</option>
              {levels.map((level) => (
                <option key={level._id} value={level._id}>
                  {level.name}
                </option>
              ))}
            </Select>
          </div>

          {visible.length === 0 ? (
            <Card>
              <EmptyState title="No courses match" description="Try a different search or level." />
            </Card>
          ) : (
            <Table>
              <THead>
                <tr>
                  <TH>Course</TH>
                  <TH>Level</TH>
                  <TH>Price</TH>
                  <TH>Status</TH>
                  <TH align="right">
                    <span className="sr-only">Actions</span>
                  </TH>
                </tr>
              </THead>
              <TBody>
                {visible.map((course) => {
                  const required = course.requiredSkills?.length ?? 0;
                  const granted = course.grantedSkills?.length ?? 0;
                  return (
                    <TR key={course._id}>
                      <TD>
                        <div className="flex items-center gap-3">
                          <CourseThumb src={course.thumbnail} className="hidden h-10 w-16 rounded-md sm:block" />
                          <div className="min-w-0">
                            <Link href={`/admin/courses/${course._id}`} className="font-medium text-foreground hover:text-primary">
                              {course.title}
                            </Link>
                            {(required > 0 || granted > 0) && (
                              <div className="mt-1 flex flex-wrap gap-1.5">
                                {required > 0 && <Badge tone="warning">Needs {plural(required, "skill")}</Badge>}
                                {granted > 0 && <Badge tone="success">Awards {plural(granted, "skill")}</Badge>}
                              </div>
                            )}
                          </div>
                        </div>
                      </TD>
                      <TD label="Level">
                        <span className="text-muted-foreground">{levelName(course)}</span>
                      </TD>
                      <TD label="Price">
                        <span className="tabular-nums text-foreground">{formatPrice(course.price)}</span>
                      </TD>
                      <TD label="Status">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={course.isPublished}
                            disabled={busyId === course._id}
                            onCheckedChange={() => togglePublish(course)}
                            aria-label={`${course.title} is published`}
                          />
                          <span className="text-sm text-muted-foreground">{course.isPublished ? "Live" : "Draft"}</span>
                        </div>
                      </TD>
                      <TD>
                        <div className="flex items-center justify-end gap-1 pt-2 md:pt-0">
                          <ButtonLink href={`/admin/courses/${course._id}`} size="sm" variant="secondary" icon={<Layers />}>
                            Build
                          </ButtonLink>
                          <IconButton label={`Edit ${course.title}`} icon={<Pencil />} onClick={() => openEdit(course)} />
                          <IconButton
                            label={`Delete ${course.title}`}
                            variant="danger-ghost"
                            icon={<Trash />}
                            loading={busyId === course._id}
                            onClick={() => remove(course)}
                          />
                        </div>
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </>
      )}

      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        dismissible={!saving}
        placement="right"
        size="lg"
        title={editing ? "Edit course" : "New course"}
        description={editing ? editing.title : "Learners see it once you publish it."}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditorOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="course-form" loading={saving}>
              {editing ? "Save changes" : "Create course"}
            </Button>
          </>
        }
      >
        <form id="course-form" onSubmit={save} className="space-y-5">
          <Field label="Title" htmlFor="course-title">
            <Input
              id="course-title"
              required
              placeholder="Introduction to machine learning"
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              data-autofocus=""
            />
          </Field>

          <Field label="Level" htmlFor="course-level">
            {activeLevels.length === 0 ? (
              <Alert tone="warning">
                Create an active level on the{" "}
                <Link href="/admin/levels" className="font-medium text-primary underline">
                  Levels page
                </Link>{" "}
                first.
              </Alert>
            ) : (
              <Select
                id="course-level"
                required
                value={form.levelId}
                onChange={(event) => setForm((current) => ({ ...current, levelId: event.target.value }))}
              >
                {activeLevels.map((level) => (
                  <option key={level._id} value={level._id}>
                    {level.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field label="Description" htmlFor="course-description" optional>
            <Textarea
              id="course-description"
              rows={3}
              placeholder="What learners will be able to do after this course"
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            />
          </Field>

          <Field label="Thumbnail URL" htmlFor="course-thumbnail" optional hint="You can also upload an image in the course builder.">
            <Input
              id="course-thumbnail"
              type="url"
              placeholder="https://"
              value={form.thumbnail}
              onChange={(event) => setForm((current) => ({ ...current, thumbnail: event.target.value }))}
            />
          </Field>
          {form.thumbnail && <CourseThumb src={form.thumbnail} alt="Thumbnail preview" className="aspect-video w-full rounded-md border border-border" />}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Display order" htmlFor="course-order">
              <Input
                id="course-order"
                type="number"
                min={1}
                value={form.order}
                onChange={(event) => setForm((current) => ({ ...current, order: event.target.value }))}
              />
            </Field>
            <Field label={`Price (${siteConfig.currency.code})`} htmlFor="course-price" hint="Use 0 for a free course.">
              <Input
                id="course-price"
                type="number"
                min={0}
                value={form.price}
                onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
              />
            </Field>
          </div>

          <Field label="Prerequisite skills" hint={`${plural(form.requiredSkills.length, "skill")} selected. Learners must master all of them to enroll.`}>
            <SkillPicker
              skills={skills}
              selected={form.requiredSkills}
              onChange={(requiredSkills) => setForm((current) => ({ ...current, requiredSkills }))}
            />
          </Field>

          <Field label="Skills awarded" hint="Given to learners when they finish every lesson.">
            <SkillPicker
              skills={skills}
              selected={form.grantedSkills}
              onChange={(grantedSkills) => setForm((current) => ({ ...current, grantedSkills }))}
            />
          </Field>

          {editing && (
            <Link
              href={`/admin/courses/${editing._id}`}
              className="flex items-center justify-between gap-3 rounded-md border border-border p-4 transition-colors hover:bg-muted"
            >
              <span>
                <span className="block font-medium text-foreground">Build course content</span>
                <span className="block text-sm text-muted-foreground">Add sections, lessons and quizzes</span>
              </span>
              <ChevronRight className="text-muted-foreground" />
            </Link>
          )}
        </form>
      </Dialog>
    </>
  );
}

function SkillPicker({ skills, selected, onChange }: { skills: Skill[]; selected: string[]; onChange: (ids: string[]) => void }) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const visible = term ? skills.filter((skill) => skill.name.toLowerCase().includes(term)) : skills;

  function toggle(id: string) {
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  }

  if (skills.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border-strong p-3 text-sm text-muted-foreground">
        No skills yet.{" "}
        <Link href="/admin/skills" className="font-medium text-primary underline">
          Create skills
        </Link>{" "}
        first.
      </p>
    );
  }

  return (
    <div className="rounded-md border border-border">
      {skills.length > 8 && (
        <div className="border-b border-border p-2">
          <Input size="sm" type="search" aria-label="Filter skills" placeholder="Filter skills" icon={<Search />} value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
      )}
      <div className="scroll-area flex max-h-44 flex-wrap content-start gap-1.5 p-2">
        {visible.length === 0 ? (
          <p className="p-1 text-sm text-muted-foreground">No skills match.</p>
        ) : (
          visible.map((skill) => {
            const isSelected = selected.includes(skill._id);
            return (
              <Chip key={skill._id} selected={isSelected} onClick={() => toggle(skill._id)}>
                {isSelected && <Check className="size-3.5" />}
                {skill.name}
              </Chip>
            );
          })
        )}
      </div>
    </div>
  );
}
