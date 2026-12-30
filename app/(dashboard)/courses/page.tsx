"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import PrerequisiteChainModal from "@/components/PrerequisiteChainModal";
import { CourseThumb } from "@/components/courses/CourseThumb";
import { Button, ButtonLink, Card, Chip, EmptyState, ErrorState, Input, PageHeader, PageLoader, Select } from "@/components/ui";
import { BookOpen, Lock, Search } from "@/components/ui/icons";
import { getMyEnrollments, getStudentCoursesWithLockStatus, getStudentLevels, type CourseWithLockStatus } from "@/lib/api/student";
import { formatPrice, refField, refId } from "@/lib/utils";

type CourseState = "ready" | "locked" | "enrolled";
type Filter = "all" | CourseState;
interface LevelOption {
  _id: string;
  name: string;
  isActive?: boolean;
}

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ready", label: "Ready to start" },
  { value: "locked", label: "Locked" },
  { value: "enrolled", label: "Enrolled" },
];

export default function CoursesPage() {
  const [items, setItems] = useState<CourseWithLockStatus[] | null>(null);
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(() => new Set());
  const [levels, setLevels] = useState<LevelOption[]>([]);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [levelId, setLevelId] = useState("all");
  const [filter, setFilter] = useState<Filter>("all");
  const [unlockTarget, setUnlockTarget] = useState<{ id: string; title: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const [courses, enrollments, levelList] = await Promise.all([
        getStudentCoursesWithLockStatus(),
        getMyEnrollments(),
        getStudentLevels().catch(() => [] as LevelOption[]),
      ]);
      setItems(courses);
      setEnrolledIds(new Set(enrollments.map((enrollment) => refId(enrollment.courseId))));
      setLevels((levelList as LevelOption[]).filter((level) => level.isActive !== false));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stateOf = useCallback(
    (item: CourseWithLockStatus): CourseState => (enrolledIds.has(item.course._id) ? "enrolled" : item.locked ? "locked" : "ready"),
    [enrolledIds]
  );

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { all: 0, ready: 0, locked: 0, enrolled: 0 };
    for (const item of items ?? []) {
      result.all += 1;
      result[stateOf(item)] += 1;
    }
    return result;
  }, [items, stateOf]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (items ?? []).filter(({ course, ...rest }) => {
      if (levelId !== "all" && refId(course.levelId) !== levelId) return false;
      if (filter !== "all" && stateOf({ course, ...rest }) !== filter) return false;
      if (term && !course.title.toLowerCase().includes(term) && !(course.description ?? "").toLowerCase().includes(term)) return false;
      return true;
    });
  }, [items, query, levelId, filter, stateOf]);

  // With no pictures at all, plain cards read better than a wall of placeholders
  const anyThumb = visible.some((item) => item.course.thumbnail);

  function clearFilters() {
    setQuery("");
    setLevelId("all");
    setFilter("all");
  }

  return (
    <>
      <PageHeader title="Courses" description="Courses unlock as you master the skills they need." />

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
      ) : !items ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <Card>
          <EmptyState icon={<BookOpen className="size-5" />} title="No courses yet" description="New courses appear here as soon as they're published." />
        </Card>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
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
            {levels.length > 0 && (
              <Select aria-label="Filter by level" value={levelId} onChange={(event) => setLevelId(event.target.value)} wrapperClassName="sm:w-52">
                <option value="all">All levels</option>
                {levels.map((level) => (
                  <option key={level._id} value={level._id}>
                    {level.name}
                  </option>
                ))}
              </Select>
            )}
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {filters.map((option) => (
              <Chip key={option.value} selected={filter === option.value} count={counts[option.value]} onClick={() => setFilter(option.value)}>
                {option.label}
              </Chip>
            ))}
          </div>

          {visible.length === 0 ? (
            <Card className="mt-6">
              <EmptyState
                icon={<Search className="size-5" />}
                title="No courses match"
                description="Try another search or clear the filters."
                action={
                  <Button variant="secondary" onClick={clearFilters}>
                    Clear filters
                  </Button>
                }
              />
            </Card>
          ) : (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((item) => (
                <li key={item.course._id}>
                  <CourseCard
                    item={item}
                    state={stateOf(item)}
                    showThumb={anyThumb}
                    onUnlock={() => setUnlockTarget({ id: item.course._id, title: item.course.title })}
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <PrerequisiteChainModal
        courseId={unlockTarget?.id ?? ""}
        courseTitle={unlockTarget?.title ?? ""}
        isOpen={unlockTarget !== null}
        onClose={() => setUnlockTarget(null)}
      />
    </>
  );
}

function CourseCard({ item, state, showThumb, onUnlock }: { item: CourseWithLockStatus; state: CourseState; showThumb: boolean; onUnlock: () => void }) {
  const { course, missingSkills } = item;
  const level = refField(course.levelId, "name");

  return (
    <Card padding="none" className="flex h-full flex-col overflow-hidden">
      {showThumb && <CourseThumb src={course.thumbnail} className="aspect-[2/1]" />}
      <div className="flex flex-1 flex-col p-4">
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          {state === "locked" && <Lock className="size-3.5" />}
          {[level, state === "enrolled" ? "Enrolled" : state === "locked" ? "Locked" : null].filter(Boolean).join(", ")}
        </p>

        <h2 className="mt-1 text-base font-medium leading-snug text-foreground">
          <Link href={`/courses/${course._id}`} className="underline-offset-4 hover:underline">
            {course.title}
          </Link>
        </h2>
        {course.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{course.description}</p>}

        {state === "locked" && missingSkills.length > 0 && (
          <p className="mt-3 text-sm text-foreground">Needs {missingSkills.map((skill) => skill.name).join(", ")}</p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="text-sm font-medium tabular-nums text-foreground">{state === "enrolled" ? "" : formatPrice(course.price)}</span>
          {state === "enrolled" ? (
            <ButtonLink href={`/learn/${course._id}`} size="sm" variant="secondary">
              Continue
            </ButtonLink>
          ) : state === "locked" ? (
            <Button size="sm" variant="secondary" onClick={onUnlock}>
              How to unlock
            </Button>
          ) : (
            <ButtonLink href={`/courses/${course._id}`} size="sm" variant="secondary">
              View course
            </ButtonLink>
          )}
        </div>
      </div>
    </Card>
  );
}
