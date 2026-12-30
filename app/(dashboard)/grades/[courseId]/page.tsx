"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { BackLink, Card, ErrorState, List, PageLoader, Panel, PanelBar, RowLink, RowText } from "@/components/ui";
import { ACTIVITY_KIND_LABELS, CATEGORIES, CATEGORY_LABELS, type ActivityKind } from "@/lib/api/activities";
import { formatShortDate } from "@/lib/api/learner-activities";
import { CELL_STATUS_LABELS, getMyCourseGrades, LEARNER_STATUS_LABELS, type MyCourseGrades } from "@/lib/api/gradebook";
import { cn } from "@/lib/utils";
import { CompletionCard } from "@/components/certificates/CompletionCard";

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

  const back = <BackLink href="/grades">All grades</BackLink>;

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
      <Panel aria-label="Course grade">
        <h1 className="text-sm text-panel-muted">{data.course.title}</h1>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="text-4xl font-semibold tabular-nums">{data.grade === null ? "No grade yet" : `${data.grade}%`}</p>
          <p className="text-sm">{LEARNER_STATUS_LABELS[data.status]}</p>
        </div>
        <PanelBar value={data.grade ?? 0} mark={passMark} label="Course grade" className="mt-6" />
        <p className="mt-4 text-sm text-panel-muted">
          Pass mark {passMark}%.{" "}
          {data.track === "cohort" ? "Work missed after a deadline counts as zero." : "You have no deadlines; your grade comes from the work you've done."}
        </p>
      </Panel>

      <dl className="my-8 grid gap-x-10 gap-y-3 sm:grid-cols-2">
        {categories.map((category) => (
          <div key={category} className="flex items-baseline justify-between gap-3 border-b border-border pb-3">
            <dt className="text-sm text-foreground">
              {CATEGORY_LABELS[category]} <span className="text-muted-foreground">({data.grading.weights[category]}% of grade)</span>
            </dt>
            <dd className="text-sm font-medium tabular-nums text-foreground">{data.categories[category] === null ? "Nothing yet" : `${data.categories[category]}%`}</dd>
          </div>
        ))}
      </dl>

      <CompletionCard courseId={courseId} />

      <section aria-label="Activities">
        <h2 className="mb-3 text-base font-semibold text-foreground">Activities</h2>
        <List>
          {data.items.map((item) => {
            const cell = item.cell;
            const scored = cell.status === "graded" || cell.status === "missing";
            const below = scored && (cell.percent ?? 0) < item.passPercent;
            const href = item.source === "activity" ? `/activities/${item.id}` : `/learn/${courseId}`;
            return (
              <li key={item.id}>
                <RowLink href={href}>
                  <RowText
                    title={item.title}
                    detail={
                      <>
                        {item.kind === "lesson_quiz" ? "Lesson quiz" : ACTIVITY_KIND_LABELS[item.kind as ActivityKind] ?? item.kind}
                        {item.isRequired ? ", required" : ""}
                        {cell.dueAt && cell.status === "none" ? `, due ${formatShortDate(cell.dueAt)}` : ""}
                        {cell.late ? ", handed in late" : ""}
                      </>
                    }
                  />
                  <span className={cn("shrink-0 text-sm tabular-nums", below ? "text-danger" : scored ? "text-foreground" : "text-muted-foreground")}>
                    {scored ? (cell.status === "missing" ? "Missed, 0%" : `${cell.percent}%`) : CELL_STATUS_LABELS[cell.status]}
                  </span>
                </RowLink>
              </li>
            );
          })}
        </List>
      </section>
    </div>
  );
}
