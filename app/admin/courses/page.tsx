"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Suspense, useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Field,
  Input,
  PageHeader,
  PageLoader,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  useErrorDialog,
} from "@/components/ui";
import { Dialog } from "@/components/ui/Dialog";
import { BookOpen, Plus, Search } from "@/components/ui/icons";
import { SelectInput } from "@/components/ui/SelectInput";
import { personName } from "@/lib/api/cohorts";
import {
  courseProgramme,
  courseProgrammeLevelName,
  createCourse,
  difficultyName,
  getCourses,
  type Course,
} from "@/lib/api/courses";
import { listProgrammes, type ProgrammeListItem } from "@/lib/api/programmes";
import { getStudentLevels } from "@/lib/api/student";
import { hasRole, rolesOf, ROLES } from "@/lib/roles";
import { formatMoney } from "@/lib/utils";

type StatusFilter = "all" | "published" | "draft";

export default function CoursesPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <CoursesContent />
    </Suspense>
  );
}

function CoursesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status: sessionStatus } = useSession();
  const roles = rolesOf(session);
  const isAdmin = hasRole(roles, ROLES.ADMIN);
  const isCoordinator = roles.includes(ROLES.COORDINATOR);
  const isInstructor = roles.includes(ROLES.INSTRUCTOR);
  const canManage = isAdmin || isCoordinator;

  const [courses, setCourses] = useState<Course[] | null>(null);
  const [programmes, setProgrammes] = useState<ProgrammeListItem[]>([]);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [programmeFilter, setProgrammeFilter] = useState("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [creating, setCreating] = useState(searchParams.get("new") === "1");

  const load = useCallback(async () => {
    try {
      const [courseList, programmeList] = await Promise.all([
        getCourses(),
        canManage ? listProgrammes() : Promise.resolve([] as ProgrammeListItem[]),
      ]);
      setCourses(courseList);
      setProgrammes(programmeList);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [canManage]);

  useEffect(() => {
    if (sessionStatus !== "loading") load();
  }, [load, sessionStatus]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (courses ?? []).filter((course) => {
      if (term && !course.title.toLowerCase().includes(term)) return false;
      if (status === "published" && !course.isPublished) return false;
      if (status === "draft" && course.isPublished) return false;
      const programme = courseProgramme(course);
      if (programmeFilter === "standalone" && programme) return false;
      if (programmeFilter !== "all" && programmeFilter !== "standalone" && programme?._id !== programmeFilter) return false;
      return true;
    });
  }, [courses, query, status, programmeFilter]);

  const description = isAdmin
    ? "Every course on the platform, standalone and in programmes."
    : isCoordinator
      ? "Courses in the programmes you coordinate and courses you teach."
      : "The courses you teach.";

  const counts = {
    all: courses?.length ?? 0,
    published: courses?.filter((course) => course.isPublished).length ?? 0,
    draft: courses?.filter((course) => !course.isPublished).length ?? 0,
  };

  return (
    <>
      <PageHeader
        title="Courses"
        description={description}
        actions={
          <Button icon={<Plus />} onClick={() => setCreating(true)}>
            New course
          </Button>
        }
      />

      {failed ? (
        <Card>
          <ErrorState title="Courses didn't load" onRetry={load} />
        </Card>
      ) : !courses ? (
        <PageLoader />
      ) : courses.length === 0 ? (
        <Card>
          <EmptyState
            icon={<BookOpen className="size-5" />}
            title={isAdmin ? "No courses yet" : "No courses here yet"}
            description={
              isAdmin
                ? "Create a standalone course, or one inside a programme."
                : "Create a course, or ask an admin or coordinator to add you as an instructor."
            }
            action={
              <Button icon={<Plus />} onClick={() => setCreating(true)}>
                New course
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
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
            {canManage && (
              <div className="lg:w-64">
                <SelectInput aria-label="Programme" value={programmeFilter} onChange={(event) => setProgrammeFilter(event.target.value)}>
                  <option value="all">All courses</option>
                  <option value="standalone">Standalone courses</option>
                  {programmes.map((programme) => (
                    <option key={programme._id} value={programme._id}>
                      {programme.title}
                    </option>
                  ))}
                </SelectInput>
              </div>
            )}
            <div className="flex gap-2">
              <Chip selected={status === "all"} count={counts.all} onClick={() => setStatus("all")}>
                All
              </Chip>
              <Chip selected={status === "published"} count={counts.published} onClick={() => setStatus("published")}>
                Published
              </Chip>
              <Chip selected={status === "draft"} count={counts.draft} onClick={() => setStatus("draft")}>
                Drafts
              </Chip>
            </div>
          </div>

          {visible.length === 0 ? (
            <Card>
              <EmptyState title="No courses match" description="Try a different search or filter." />
            </Card>
          ) : (
            <Table>
              <THead>
                <tr>
                  <TH>Course</TH>
                  <TH>Programme</TH>
                  <TH>Instructors</TH>
                  <TH align="right">Price</TH>
                  <TH>Status</TH>
                </tr>
              </THead>
              <TBody>
                {visible.map((course) => {
                  const programme = courseProgramme(course);
                  const levelName = courseProgrammeLevelName(course);
                  return (
                    <TR key={course._id}>
                      <TD label="Course">
                        <Link href={`/admin/courses/${course._id}`} className="block font-medium text-foreground hover:text-primary">
                          {course.title}
                        </Link>
                        <span className="block text-xs text-muted-foreground">{difficultyName(course) ?? "No difficulty"}</span>
                      </TD>
                      <TD label="Programme">
                        {programme ? (
                          <>
                            <span className="block text-foreground">{programme.title}</span>
                            {levelName && <span className="block text-xs text-muted-foreground">{levelName}</span>}
                          </>
                        ) : (
                          <span className="text-muted-foreground">Standalone</span>
                        )}
                      </TD>
                      <TD label="Instructors">
                        <span className="text-muted-foreground">
                          {course.instructors?.length ? course.instructors.map(personName).join(", ") : "None yet"}
                        </span>
                      </TD>
                      <TD label="Price" align="right">
                        <span className="tabular-nums">{course.price > 0 ? formatMoney(course.price) : "Free"}</span>
                      </TD>
                      <TD label="Status">
                        {course.isPublished ? (
                          <Badge tone="success" dot>
                            Published
                          </Badge>
                        ) : (
                          <Badge dot>Draft</Badge>
                        )}
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </>
      )}

      {creating && (
        <NewCourseDialog
          programmes={programmes}
          canSetPrice={canManage}
          requireProgramme={!isAdmin && !isInstructor}
          onClose={() => setCreating(false)}
          onCreated={(id) => {
            setCreating(false);
            router.push(`/admin/courses/${id}`);
          }}
        />
      )}
    </>
  );
}

function NewCourseDialog({
  programmes,
  canSetPrice,
  requireProgramme,
  onClose,
  onCreated,
}: {
  programmes: ProgrammeListItem[];
  canSetPrice: boolean;
  requireProgramme: boolean;
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const showError = useErrorDialog();
  const [difficulties, setDifficulties] = useState<{ _id: string; name: string }[] | null>(null);
  const [title, setTitle] = useState("");
  const [levelId, setLevelId] = useState("");
  const [programmeId, setProgrammeId] = useState(requireProgramme ? (programmes[0]?._id ?? "") : "");
  const [programmeLevelId, setProgrammeLevelId] = useState("");
  const [price, setPrice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getStudentLevels()
      .then((levels) => {
        setDifficulties(levels);
        if (levels[0]) setLevelId(levels[0]._id);
      })
      .catch(() => setDifficulties([]));
  }, []);

  const programme = programmes.find((item) => item._id === programmeId);
  const programmeLevels = [...(programme?.levels ?? [])].sort((a, b) => a.order - b.order);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const course = await createCourse({
        title: title.trim(),
        levelId,
        programmeId: programmeId || undefined,
        programmeLevelId: programmeId && programmeLevelId ? programmeLevelId : undefined,
        price: canSetPrice && price ? Number(price) : undefined,
      });
      toast.success("Course created");
      onCreated(course._id);
    } catch (error) {
      showError({ title: "The course wasn't created", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onClose={onClose} title="New course">
      <form onSubmit={submit} className="space-y-5">
        <Field label="Title" htmlFor="course-title">
          <Input
            id="course-title"
            required
            placeholder="Python for AI"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </Field>

        <Field label="Difficulty" htmlFor="course-difficulty">
          <SelectInput
            id="course-difficulty"
            value={levelId}
            disabled={!difficulties}
            onChange={(event) => setLevelId(event.target.value)}
          >
            {!difficulties && <option>Loading</option>}
            {difficulties?.length === 0 && <option value="">No difficulty levels exist yet</option>}
            {difficulties?.map((difficulty) => (
              <option key={difficulty._id} value={difficulty._id}>
                {difficulty.name}
              </option>
            ))}
          </SelectInput>
        </Field>

        {programmes.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Programme" htmlFor="course-programme">
              <SelectInput
                id="course-programme"
                value={programmeId}
                onChange={(event) => {
                  setProgrammeId(event.target.value);
                  setProgrammeLevelId("");
                }}
              >
                {!requireProgramme && <option value="">Standalone course</option>}
                {programmes.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.title}
                  </option>
                ))}
              </SelectInput>
            </Field>
            {programmeId && programmeLevels.length > 0 && (
              <Field label="Level" htmlFor="course-programme-level">
                <SelectInput id="course-programme-level" value={programmeLevelId} onChange={(event) => setProgrammeLevelId(event.target.value)}>
                  <option value="">No level yet</option>
                  {programmeLevels.map((level) => (
                    <option key={level._id} value={level._id}>
                      {level.name}
                    </option>
                  ))}
                </SelectInput>
              </Field>
            )}
          </div>
        )}

        {canSetPrice && (
          <Field label="Price in naira (leave empty for free)" htmlFor="course-price">
            <Input
              id="course-price"
              type="number"
              min={0}
              placeholder="0"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
            />
          </Field>
        )}

        <p className="text-sm text-muted-foreground">
          The course starts as a draft. Add modules and lessons next, then publish it when it&apos;s ready.
        </p>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} disabled={!title.trim() || !levelId || (requireProgramme && !programmeId)}>
            Create course
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
