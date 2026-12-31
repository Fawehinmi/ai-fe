"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, EmptyState, ErrorState, Input, PageHeader, PageLoader } from "@/components/ui";
import { ChevronRight, Search } from "@/components/ui/icons";
import { ListChecks } from "@/components/ui/icons-extra";
import { courseProgramme, getCourses, type Course } from "@/lib/api/courses";

export default function AssessmentsPage() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    try {
      setCourses(await getCourses());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (courses ?? []).filter((course) => !term || course.title.toLowerCase().includes(term));
  }, [courses, search]);

  const header = <PageHeader title="Assessments" description="Quizzes, tests, assignments and projects for each of your courses." />;

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState title="Courses didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!courses) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  return (
    <>
      {header}
      {courses.length === 0 ? (
        <Card>
          <EmptyState icon={<ListChecks className="size-5" />} title="No courses yet" description="Assessments belong to a course. Create a course first." />
        </Card>
      ) : (
        <>
          <div className="mb-4 max-w-md">
            <Input type="search" aria-label="Search courses" placeholder="Search courses" icon={<Search />} value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {visible.map((course) => {
              const programme = courseProgramme(course);
              return (
                <li key={course._id}>
                  <Link href={`/admin/assessments/${course._id}`} className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-muted">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-foreground">{course.title}</span>
                      <span className="block truncate text-sm text-muted-foreground">{programme ? programme.title : "Standalone course"}</span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-faint-foreground" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
