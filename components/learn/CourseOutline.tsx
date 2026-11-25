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
        "relative z-10 mt-1 flex size-3.5 shrink-0 items-center justify-center rounded-full border-2 bg-surface",
        state === "done" && "border-success bg-success",
        state === "current" && "border-primary ring-4 ring-primary/15",
        state === "locked" && "border-dashed border-border-strong",
        state === "open" && "border-border-strong"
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
  onSelect,
}: {
  courseId: string;
  courseTitle: string;
  modules: OutlineModule[];
  activities?: LearnerActivityListItem[];
  currentId: string | null;
  completed: Set<string>;
  progress: number | null;
  onSelect: (lessonId: string) => void;
}) {
  const now = Date.now();
  return (
    <nav aria-label="Course outline" className="space-y-6 p-5">
      <div className="space-y-3">
        <Link href={`/courses/${courseId}`} className="block font-semibold leading-snug text-foreground hover:text-primary">
          {courseTitle}
        </Link>
        <div className="flex gap-4 text-sm">
          <Link href={`/announcements?courseId=${courseId}`} className="font-medium text-primary hover:underline">
            Announcements
          </Link>
          <Link href={`/discussions?courseId=${courseId}`} className="font-medium text-primary hover:underline">
            Discussion
          </Link>
          <Link href={`/grades/${courseId}`} className="font-medium text-primary hover:underline">
            Progress
          </Link>
        </div>
        {progress !== null && (
          <div className="space-y-1.5">
            <Progress value={progress} label="Course progress" />
            <p className="text-xs text-muted-foreground">{progress}% complete</p>
          </div>
        )}
      </div>

      {modules.map((module) => {
        const moduleActivities = activities.filter((activity) => activity.sectionId === module._id).sort((a, b) => a.order - b.order);
        return (
          <section key={module._id} aria-label={module.title}>
            <p className="text-xs font-medium text-muted-foreground">{module.weekNumber ? `Week ${module.weekNumber}` : "Module"}</p>
            <h3 className="mt-0.5 text-sm font-semibold text-foreground">{module.title}</h3>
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
                        "flex w-full items-start gap-3 rounded-md py-2 pr-2 text-left transition-colors",
                        state === "current" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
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
                    className="flex w-full items-start gap-3 rounded-md py-2 pr-2 text-left text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <span aria-hidden="true" className="relative z-10 mt-1 size-3.5 shrink-0 rounded-[3px] border-2 border-primary bg-surface" />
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
