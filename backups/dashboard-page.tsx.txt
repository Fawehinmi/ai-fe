"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import StreakCard from "@/components/StreakCard";
import { CourseThumb } from "@/components/courses/CourseThumb";
import { ButtonLink, Card, EmptyState, ErrorState, PageHeader, PageLoader, Progress } from "@/components/ui";
import { BookOpen, CheckCircle } from "@/components/ui/icons";
import { getMyEnrollments, type Enrollment } from "@/lib/api/student";

type CourseSummary = { _id: string; title?: string; description?: string; thumbnail?: string };

function courseOf(enrollment: Enrollment): CourseSummary {
  const course = enrollment.courseId;
  return typeof course === "object" && course !== null ? course : { _id: course };
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [enrollments, setEnrollments] = useState<Enrollment[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setEnrollments(await getMyEnrollments());
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const firstName = session?.user?.name?.trim().split(/\s+/)[0];
  const header = <PageHeader title={firstName ? `Welcome back, ${firstName}` : "Welcome back"} description="Pick up where you left off." />;

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState
            title="Your courses didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      </>
    );
  }

  if (!enrollments) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  const active = enrollments.filter((enrollment) => enrollment.status === "ACTIVE");
  const completed = enrollments.filter((enrollment) => enrollment.status === "COMPLETED");
  const [resume, ...inProgress] = active;

  return (
    <>
      {header}

      <div className="space-y-6">
        {resume ? (
          <ResumeCard enrollment={resume} />
        ) : (
          <Card>
            <EmptyState
              icon={<BookOpen className="size-5" />}
              title={completed.length > 0 ? "Ready for your next course?" : "You haven't started a course yet"}
              description="Find a course that matches your skills and start your first lesson."
              action={<ButtonLink href="/courses">Browse courses</ButtonLink>}
            />
          </Card>
        )}
        <StreakCard />
      </div>

      {inProgress.length > 0 && (
        <section className="mt-10" aria-labelledby="in-progress-heading">
          <div className="flex items-center justify-between gap-3">
            <h2 id="in-progress-heading" className="text-lg font-semibold text-foreground">
              Also in progress
            </h2>
            <ButtonLink href="/courses" variant="ghost" size="sm">
              Browse courses
            </ButtonLink>
          </div>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {inProgress.map((enrollment) => (
              <li key={enrollment._id}>
                <CourseProgressCard enrollment={enrollment} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {completed.length > 0 && (
        <section className="mt-10" aria-labelledby="completed-heading">
          <h2 id="completed-heading" className="text-lg font-semibold text-foreground">
            Completed
          </h2>
          <Card padding="none" className="mt-4">
            <ul className="divide-y divide-border">
              {completed.map((enrollment) => {
                const course = courseOf(enrollment);
                return (
                  <li key={enrollment._id} className="flex items-center gap-3 px-5 py-3.5">
                    <CheckCircle className="size-5 text-success" />
                    <span className="min-w-0 flex-1 truncate font-medium text-foreground">{course.title ?? "Course"}</span>
                    <ButtonLink href={`/courses/${course._id}`} variant="ghost" size="sm">
                      View course
                    </ButtonLink>
                  </li>
                );
              })}
            </ul>
          </Card>
        </section>
      )}
    </>
  );
}

function ResumeCard({ enrollment }: { enrollment: Enrollment }) {
  const course = courseOf(enrollment);
  const progress = enrollment.progressPercentage ?? 0;

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="grid sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <CourseThumb src={course.thumbnail} className="aspect-video sm:aspect-auto sm:h-full" />
        <div className="flex flex-col p-5 sm:p-6">
          <p className="text-sm text-muted-foreground">Continue learning</p>
          <h2 className="mt-1 text-lg font-semibold text-foreground">{course.title ?? "Your course"}</h2>
          {course.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{course.description}</p>}
          <div className="mt-5 flex items-center gap-3">
            <Progress value={progress} label="Course progress" />
            <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{progress}%</span>
          </div>
          <div className="mt-5">
            <ButtonLink href={`/learn/${course._id}`}>Resume course</ButtonLink>
          </div>
        </div>
      </div>
    </Card>
  );
}

function CourseProgressCard({ enrollment }: { enrollment: Enrollment }) {
  const course = courseOf(enrollment);
  const progress = enrollment.progressPercentage ?? 0;

  return (
    <Card padding="none" className="flex h-full flex-col overflow-hidden">
      <CourseThumb src={course.thumbnail} className="aspect-video" />
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold leading-snug text-foreground">
          <Link href={`/learn/${course._id}`} className="hover:text-primary">
            {course.title ?? "Course"}
          </Link>
        </h3>
        <div className="mt-auto flex items-center gap-3 pt-4">
          <Progress value={progress} label={`${course.title ?? "Course"} progress`} />
          <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{progress}%</span>
        </div>
      </div>
    </Card>
  );
}
