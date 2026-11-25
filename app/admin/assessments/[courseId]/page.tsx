"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Badge, Button, ButtonLink, Card, EmptyState, ErrorState, PageHeader, PageLoader } from "@/components/ui";
import { ChevronLeft, Plus } from "@/components/ui/icons";
import { ListChecks } from "@/components/ui/icons-extra";
import { CourseGradingCard } from "@/components/admin/CourseGradingCard";
import { NewActivityDialog } from "@/components/admin/NewActivityDialog";
import {
  ACTIVITY_KIND_LABELS,
  getCourseBasics,
  getCourseSections,
  listActivities,
  scheduleSummary,
  type Activity,
  type CourseSection,
} from "@/lib/api/activities";

export default function CourseAssessmentsPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [title, setTitle] = useState<string | null>(null);
  const [sections, setSections] = useState<CourseSection[]>([]);
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [creatingIn, setCreatingIn] = useState<string | null | undefined>(undefined);

  const load = useCallback(async () => {
    try {
      const [course, sectionList, activityList] = await Promise.all([getCourseBasics(courseId), getCourseSections(courseId), listActivities(courseId)]);
      setTitle(course.title);
      setSections([...sectionList].sort((a, b) => a.order - b.order));
      setActivities(activityList);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [courseId]);

  useEffect(() => {
    load();
  }, [load]);

  const back = (
    <Link href="/admin/assessments" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Assessments
    </Link>
  );

  if (failed) {
    return (
      <>
        {back}
        <Card>
          <ErrorState title="This course's assessments didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!activities || title === null) {
    return (
      <>
        {back}
        <PageLoader />
      </>
    );
  }

  return (
    <>
      {back}
      <PageHeader
        title={title}
        description="Assessments by module. Due dates are counted from each cohort's start date; self-paced learners have no deadlines."
        actions={
          <>
            <ButtonLink href={`/admin/assessments/${courseId}/gradebook`} variant="secondary">
              Gradebook
            </ButtonLink>
            <Button icon={<Plus />} disabled={sections.length === 0} onClick={() => setCreatingIn(null)}>
              New activity
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="space-y-6">
          {sections.length === 0 ? (
            <Card>
              <EmptyState
                icon={<ListChecks className="size-5" />}
                title="This course has no modules yet"
                description="Add modules in the course builder first. Activities belong to a module."
              />
            </Card>
          ) : (
            sections.map((section) => {
              const list = activities.filter((activity) => activity.sectionId === section._id).sort((a, b) => a.order - b.order);
              return (
                <section key={section._id} aria-label={section.title}>
                  <div className="mb-2 flex items-baseline justify-between gap-3">
                    <h2 className="text-sm font-semibold text-foreground">
                      {section.weekNumber ? <span className="text-muted-foreground">Week {section.weekNumber}, </span> : null}
                      {section.title}
                    </h2>
                    <Button size="sm" variant="ghost" onClick={() => setCreatingIn(section._id)}>
                      Add activity
                    </Button>
                  </div>
                  {list.length === 0 ? (
                    <p className="rounded-md border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">No activities in this module.</p>
                  ) : (
                    <ul className="divide-y divide-border rounded-md border border-border bg-surface">
                      {list.map((activity) => (
                        <li key={activity._id}>
                          <Link
                            href={`/admin/activities/${activity._id}`}
                            className="flex flex-col gap-1 px-4 py-3 transition-colors hover:bg-muted sm:flex-row sm:items-center sm:justify-between"
                          >
                            <span className="min-w-0">
                              <span className="block text-xs text-muted-foreground">{ACTIVITY_KIND_LABELS[activity.kind]}</span>
                              <span className="block truncate font-medium text-foreground">{activity.title}</span>
                              <span className="block text-sm text-muted-foreground">
                                {activity.maxPoints} marks. {scheduleSummary(activity)}.
                              </span>
                            </span>
                            <span className="flex shrink-0 gap-2">
                              {activity.isRequired && <Badge>Required</Badge>}
                              {activity.isPublished ? (
                                <Badge tone="success" dot>
                                  Published
                                </Badge>
                              ) : (
                                <Badge dot>Draft</Badge>
                              )}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })
          )}
        </div>

        <CourseGradingCard courseId={courseId} />
      </div>

      {creatingIn !== undefined && (
        <NewActivityDialog sections={sections} defaultSectionId={creatingIn ?? undefined} onClose={() => setCreatingIn(undefined)} />
      )}
    </>
  );
}
