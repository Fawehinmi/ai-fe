"use client";

import Link from "next/link";
import { Progress } from "@/components/ui";
import { ACTIVITY_KIND_LABELS } from "@/lib/api/activities";
import { formatShortDate, type LearnerActivityListItem } from "@/lib/api/learner-activities";
import { CONTENT_TYPE_LABELS, type Lesson } from "@/lib/api/lessons";
import { cn } from "@/lib/utils";

export interface OutlineModule {
  _id: string;
  title: string;
  weekNumber?: number | null;
  lessons: Lesson[];
}

type NodeState = "done" | "current" | "locked" | "open";

function Node({ state }: { state: NodeState }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative z-10 mt-1 flex size-3.5 shrink-0 items-center justify-center rounded-full border-2",
        state === "done" && "border-success bg-success",
        state === "current" && "border-primary bg-primary",
        state === "locked" && "border-dashed border-border-strong bg-surface",
        state === "open" && "border-border-strong bg-surface"
      )}
    />
  );
}

export function CourseOutline({
  courseId,
  courseTitle,
  modules,
  activities = [],
  currentId,
  completed,
  progress,
  staff = false,
  onSelect,
}: {
  courseId: string;
  courseTitle: string;
  modules: OutlineModule[];
  activities?: LearnerActivityListItem[];
  currentId: string | null;
  completed: Set<string>;
  progress: number | null;
  /** Staff preview: there is no learner progress to show */
  staff?: boolean;
  onSelect: (lessonId: string) => void;
}) {
  const now = Date.now();
  return (
    <nav aria-label="Course outline" className="space-y-6 p-5">
      <div className="space-y-3">
        <Link href={`/courses/${courseId}`} className="block font-medium leading-snug text-foreground underline-offset-4 hover:underline">
          {courseTitle}
        </Link>
        <div className="flex gap-4 text-sm">
          <Link href={`/announcements?courseId=${courseId}`} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Announcements
          </Link>
          <Link href={`/discussions?courseId=${courseId}`} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Discussion
          </Link>
          {!staff && (
            <Link href={`/grades/${courseId}`} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              Progress
            </Link>
          )}
        </div>
        {progress !== null && (
          <div className="space-y-1.5">
            <Progress value={progress} label="Course progress" />
            <p className="text-sm tabular-nums text-muted-foreground">{progress}% complete</p>
          </div>
        )}
      </div>

      {modules.map((module) => {
        const moduleActivities = activities.filter((activity) => activity.sectionId === module._id).sort((a, b) => a.order - b.order);
        return (
          <section key={module._id} aria-label={module.title}>
            <p className="text-sm text-muted-foreground">{module.weekNumber ? `Week ${module.weekNumber}` : "Module"}</p>
            <h3 className="text-sm font-medium text-foreground">{module.title}</h3>
            <ol className="mt-3">
              {module.lessons.map((lesson, index) => {
                const locked = Boolean(lesson.opensAt && new Date(lesson.opensAt).getTime() > now) || Boolean(lesson.contentLocked && !lesson.isFree);
                const state: NodeState = lesson._id === currentId ? "current" : completed.has(lesson._id) ? "done" : locked ? "locked" : "open";
                const last = index === module.lessons.length - 1 && moduleActivities.length === 0;
                return (
                  <li key={lesson._id} className="relative">
                    {!last && <span aria-hidden="true" className="absolute left-[6px] top-5 bottom-0 w-0.5 bg-border" />}
                    <button
                      type="button"
                      onClick={() => onSelect(lesson._id)}
                      aria-current={state === "current" ? "step" : undefined}
                      className={cn(
                        "-mx-2 flex w-[calc(100%+1rem)] items-start gap-3 rounded-md px-2 py-2 text-left transition-colors",
                        state === "current" ? "bg-primary-soft text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <Node state={state} />
                      <span className="min-w-0">
                        <span className={cn("block text-sm leading-snug", state === "current" && "font-medium")}>{lesson.title}</span>
                        <span className="block text-xs text-muted-foreground">
                          {CONTENT_TYPE_LABELS[lesson.contentType] ?? lesson.contentType}
                          {lesson.estimatedDuration ? `, ${lesson.estimatedDuration} min` : ""}
                          {state === "done" ? ", done" : ""}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
              {moduleActivities.map((activity) => (
                <li key={activity._id}>
                  <Link
                    href={`/activities/${activity._id}`}
                    className="-mx-2 flex w-[calc(100%+1rem)] items-start gap-3 rounded-md px-2 py-2 text-left text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <span aria-hidden="true" className="relative z-10 mt-1 size-3.5 shrink-0 rounded-[3px] border-2 border-border-strong bg-surface" />
                    <span className="min-w-0">
                      <span className="block text-sm leading-snug text-foreground">{activity.title}</span>
                      <span className="block text-xs">
                        {ACTIVITY_KIND_LABELS[activity.kind]}
                        {activity.dueAt ? `, due ${formatShortDate(activity.dueAt)}` : ""}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </nav>
  );
}
