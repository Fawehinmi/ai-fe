"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge, ButtonLink, Card, EmptyState, ErrorState, List, PageHeader, PageLoader, RowLink, RowText, type BadgeTone } from "@/components/ui";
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
        <List>
          {courses.map((entry) => (
            <li key={entry.course._id}>
              <RowLink href={`/grades/${entry.course._id}`}>
                <RowText
                  title={entry.course.title}
                  detail={
                    <>
                      {entry.graded} of {entry.total} marked
                      {entry.pending ? `, ${entry.pending} waiting for marking` : ""}
                      {entry.nextDue?.cell.dueAt ? `. Next due: ${entry.nextDue.title}, ${formatShortDate(entry.nextDue.cell.dueAt)}` : ""}
                    </>
                  }
                />
                <span className="flex shrink-0 flex-col-reverse items-end gap-1 sm:flex-row sm:items-center sm:gap-6">
                  <Badge tone={TONES[entry.status]} dot>
                    {LEARNER_STATUS_LABELS[entry.status]}
                  </Badge>
                  <span className="text-right sm:w-24">
                    <span
                      className={cn(
                        "block font-medium tabular-nums",
                        entry.grade === null ? "text-muted-foreground" : entry.grade >= entry.passMark ? "text-foreground" : "text-danger"
                      )}
                    >
                      {entry.grade === null ? "No grade" : `${entry.grade}%`}
                    </span>
                    <span className="block text-sm tabular-nums text-muted-foreground">Pass {entry.passMark}%</span>
                  </span>
                </span>
              </RowLink>
            </li>
          ))}
        </List>
      )}
    </>
  );
}
