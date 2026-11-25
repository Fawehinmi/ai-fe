"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Badge, Card, ErrorState, PageLoader, type BadgeTone } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { ACTIVITY_KIND_LABELS, CATEGORIES, CATEGORY_LABELS, type ActivityKind } from "@/lib/api/activities";
import { formatShortDate } from "@/lib/api/learner-activities";
import { CELL_STATUS_LABELS, getMyCourseGrades, LEARNER_STATUS_LABELS, type LearnerStatus, type MyCourseGrades } from "@/lib/api/gradebook";
import { cn } from "@/lib/utils";
import { CompletionCard } from "@/components/certificates/CompletionCard";

const TONES: Record<LearnerStatus, BadgeTone> = { on_track: "neutral", at_risk: "danger", passed: "success", failed: "danger" };

export default function CourseGradesPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [data, setData] = useState<MyCourseGrades | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await getMyCourseGrades(courseId));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [courseId]);

  useEffect(() => {
    load();
  }, [load]);

  const back = (
    <Link href="/grades" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      All grades
    </Link>
  );

  if (failed) {
    return (
      <>
        {back}
        <Card>
          <ErrorState title="Your grades didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!data) {
    return (
      <>
        {back}
        <PageLoader />
      </>
    );
  }

  const categories = CATEGORIES.filter((category) => data.grading.weights[category] > 0);
  const passMark = data.grading.passMark;

  return (
    <div className="mx-auto max-w-3xl">
      {back}
      <header className="mb-8">
        <p className="text-sm text-muted-foreground">Grades</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{data.course.title}</h1>
      </header>

      <section aria-label="Course grade" className="mb-8 rounded-md border border-border bg-surface p-5">
        <div className="flex flex-wrap items-baseline gap-3">
          <p className={cn("text-4xl font-semibold tabular-nums", data.grade !== null && data.grade < passMark ? "text-danger" : "text-foreground")}>
            {data.grade === null ? "None yet" : `${data.grade}%`}
          </p>
          <Badge tone={TONES[data.status]} dot>
            {LEARNER_STATUS_LABELS[data.status]}
          </Badge>
        </div>
        <div className="relative mt-4 h-2 rounded-full bg-muted" aria-hidden="true">
          <div className={cn("h-full rounded-full", data.grade !== null && data.grade >= passMark ? "bg-success" : "bg-primary")} style={{ width: `${data.grade ?? 0}%` }} />
          <div className="absolute -top-1 h-4 w-0.5 bg-foreground" style={{ left: `${passMark}%` }} />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Pass mark {passMark}%.{" "}
          {data.track === "cohort" ? "Work missed after a deadline counts as zero." : "You have no deadlines; your grade comes from the work you've done."}
        </p>

        <dl className="mt-5 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
          {categories.map((category) => (
            <div key={category} className="flex items-baseline justify-between gap-3">
              <dt className="text-sm text-foreground">
                {CATEGORY_LABELS[category]} <span className="text-muted-foreground">({data.grading.weights[category]}%)</span>
              </dt>
              <dd className="text-sm font-medium tabular-nums text-foreground">{data.categories[category] === null ? "Nothing yet" : `${data.categories[category]}%`}</dd>
            </div>
          ))}
        </dl>
      </section>

      <CompletionCard courseId={courseId} />

      <section aria-label="Activities">
        <h2 className="mb-3 text-base font-semibold text-foreground">Activities</h2>
        <ul className="divide-y divide-border rounded-md border border-border bg-surface">
          {data.items.map((item) => {
            const cell = item.cell;
            const scored = cell.status === "graded" || cell.status === "missing";
            const below = scored && (cell.percent ?? 0) < item.passPercent;
            const href = item.source === "activity" ? `/activities/${item.id}` : `/learn/${courseId}`;
            return (
              <li key={item.id}>
                <Link href={href} className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">{item.title}</span>
                    <span className="block text-xs text-muted-foreground">
                      {item.kind === "lesson_quiz" ? "Lesson quiz" : ACTIVITY_KIND_LABELS[item.kind as ActivityKind] ?? item.kind}
                      {item.isRequired ? ", required" : ""}
                      {cell.dueAt && cell.status === "none" ? `, due ${formatShortDate(cell.dueAt)}` : ""}
                      {cell.late ? ", handed in late" : ""}
                    </span>
                  </span>
                  <span className={cn("shrink-0 text-sm tabular-nums", below ? "text-danger" : scored ? "text-foreground" : "text-muted-foreground")}>
                    {scored ? (cell.status === "missing" ? "Missed, 0%" : `${cell.percent}%`) : CELL_STATUS_LABELS[cell.status]}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
