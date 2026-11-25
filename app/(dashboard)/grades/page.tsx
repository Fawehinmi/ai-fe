"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge, ButtonLink, Card, EmptyState, ErrorState, PageHeader, PageLoader, type BadgeTone } from "@/components/ui";
import { ListChecks } from "@/components/ui/icons-extra";
import { formatShortDate } from "@/lib/api/learner-activities";
import { getMyGrades, LEARNER_STATUS_LABELS, type LearnerStatus, type MyCourseGradeSummary } from "@/lib/api/gradebook";
import { cn } from "@/lib/utils";

const TONES: Record<LearnerStatus, BadgeTone> = { on_track: "neutral", at_risk: "danger", passed: "success", failed: "danger" };

export default function GradesPage() {
  const [courses, setCourses] = useState<MyCourseGradeSummary[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setCourses(await getMyGrades());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const header = <PageHeader title="Grades" description="Your running grade in each course, what's being marked, and what's due next." />;

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState title="Your grades didn't load" onRetry={load} />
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
          <EmptyState
            icon={<ListChecks className="size-5" />}
            title="No grades yet"
            description="Courses with quizzes, assignments or projects show up here once you're enrolled."
            action={<ButtonLink href="/courses" variant="secondary">Browse courses</ButtonLink>}
          />
        </Card>
      ) : (
        <ul className="divide-y divide-border rounded-md border border-border bg-surface">
          {courses.map((entry) => (
            <li key={entry.course._id}>
              <Link href={`/grades/${entry.course._id}`} className="grid gap-3 px-4 py-4 transition-colors hover:bg-muted sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <span className="min-w-0">
                  <span className="block truncate font-medium text-foreground">{entry.course.title}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {entry.graded} of {entry.total} marked
                    {entry.pending ? `, ${entry.pending} waiting for marking` : ""}
                    {entry.nextDue?.cell.dueAt ? `. Next due: ${entry.nextDue.title}, ${formatShortDate(entry.nextDue.cell.dueAt)}` : ""}
                  </span>
                </span>
                <span className="flex items-center gap-4">
                  <Badge tone={TONES[entry.status]} dot>
                    {LEARNER_STATUS_LABELS[entry.status]}
                  </Badge>
                  <span className="w-20 text-right">
                    <span
                      className={cn(
                        "block text-2xl font-semibold tabular-nums",
                        entry.grade === null ? "text-muted-foreground" : entry.grade >= entry.passMark ? "text-foreground" : "text-danger"
                      )}
                    >
                      {entry.grade === null ? "None" : `${entry.grade}%`}
                    </span>
                    <span className="block text-xs text-muted-foreground">pass {entry.passMark}%</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
