"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Alert, Button, ButtonLink, Card, EmptyState, ErrorState, PageLoader, useErrorDialog } from "@/components/ui";
import { Dialog } from "@/components/ui/Dialog";
import { CheckCircle } from "@/components/ui/icons";
import { Lock } from "@/components/ui/icons-extra";
import { CourseOutline, type OutlineModule } from "@/components/learn/CourseOutline";
import { LessonContent } from "@/components/learn/LessonContent";
import { LessonQuiz } from "@/components/learn/LessonQuiz";
import { listCourseActivities, type LearnerActivityListItem } from "@/lib/api/learner-activities";
import { CONTENT_TYPE_LABELS, type Lesson } from "@/lib/api/lessons";
import { isStaff, rolesOf } from "@/lib/roles";
import {
  getMyEnrollment,
  getStudentCourse,
  getStudentCourseSections,
  getStudentSectionLessons,
  markLessonComplete,
  verifyEnrollment,
  type Course,
  type Enrollment,
} from "@/lib/api/student";

function formatOpening(date: string): string {
  return new Intl.DateTimeFormat("en-NG", { weekday: "long", day: "numeric", month: "long" }).format(new Date(date));
}

export default function LearnPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Learn />
    </Suspense>
  );
}

function Learn() {
  const { courseId } = useParams<{ courseId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const showError = useErrorDialog();
  const { data: session, status } = useSession();
  const staff = isStaff(rolesOf(session));

  const reference = searchParams.get("reference") ?? searchParams.get("trxref");
  const requestedLesson = searchParams.get("lesson");

  const [confirming, setConfirming] = useState(Boolean(reference));
  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [modules, setModules] = useState<OutlineModule[] | null>(null);
  const [activities, setActivities] = useState<LearnerActivityListItem[]>([]);
  const [failed, setFailed] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(requestedLesson);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [completing, setCompleting] = useState(false);

  // Coming back from Paystack after buying the course
  useEffect(() => {
    if (!reference) return;
    verifyEnrollment(courseId, reference)
      .then(() => toast.success("Payment confirmed. You're enrolled."))
      .catch((error) => showError({ title: "Your payment couldn't be confirmed", error }))
      .finally(() => {
        setConfirming(false);
        router.replace(`/learn/${courseId}`);
      });
  }, [reference, courseId, router, showError]);

  const load = useCallback(async () => {
    try {
      const [courseData, enrollmentData, sections, activityList] = await Promise.all([
        getStudentCourse(courseId),
        staff ? null : getMyEnrollment(courseId),
        getStudentCourseSections(courseId),
        listCourseActivities(courseId),
      ]);
      const sorted = [...sections].sort((a: any, b: any) => a.order - b.order);
      const lessonLists = await Promise.all(sorted.map((section: any) => getStudentSectionLessons(section._id)));
      const built: OutlineModule[] = sorted
        .map((section: any, index: number) => ({
          _id: section._id,
          title: section.title,
          weekNumber: section.weekNumber ?? null,
          lessons: [...(lessonLists[index] as Lesson[])].sort((a, b) => a.order - b.order),
        }))
        .filter((module) => module.lessons.length > 0 || activityList.some((activity) => activity.sectionId === module._id));

      setCourse(courseData);
      setEnrollment(enrollmentData);
      setModules(built);
      setActivities(activityList);
      setFailed(false);

      const done = new Set((enrollmentData?.completedLessons ?? []).map(String));
      const all = built.flatMap((module) => module.lessons);
      setCurrentId((current) => current ?? (all.find((lesson) => !done.has(lesson._id)) ?? all[0])?._id ?? null);
    } catch {
      setFailed(true);
    }
  }, [courseId, staff]);

  useEffect(() => {
    if (!confirming && status !== "loading") load();
  }, [load, confirming, status]);

  const lessons = useMemo(() => (modules ?? []).flatMap((module) => module.lessons), [modules]);
  const completed = useMemo(() => new Set((enrollment?.completedLessons ?? []).map(String)), [enrollment]);
  const index = lessons.findIndex((lesson) => lesson._id === currentId);
  const lesson = index >= 0 ? lessons[index] : null;
  const module = modules?.find((item) => item.lessons.some((entry) => entry._id === currentId)) ?? null;
  const previous = index > 0 ? lessons[index - 1] : null;
  const next = index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null;

  function select(lessonId: string) {
    setCurrentId(lessonId);
    setOutlineOpen(false);
    router.replace(`/learn/${courseId}?lesson=${lessonId}`, { scroll: false });
    window.scrollTo({ top: 0 });
  }

  async function complete() {
    if (!lesson) return;
    setCompleting(true);
    try {
      setEnrollment(await markLessonComplete(courseId, lesson._id));
      toast.success("Lesson complete");
      if (next) select(next._id);
    } catch (error) {
      showError({ title: "This lesson can't be completed yet", error });
    } finally {
      setCompleting(false);
    }
  }

  if (confirming) return <PageLoader label="Confirming your payment" />;
  if (failed) {
    return (
      <div className="page-width py-10">
        <Card>
          <ErrorState title="This course didn't load" onRetry={load} />
        </Card>
      </div>
    );
  }
  if (!course || !modules) return <PageLoader />;

  if (lessons.length === 0 && activities.length === 0) {
    return (
      <div className="page-width py-10">
        <Card>
          <EmptyState title="No lessons yet" description="The instructors are still preparing this course. Check back soon." />
        </Card>
      </div>
    );
  }

  const progress = enrollment ? enrollment.progressPercentage : null;
  const outline = (
    <CourseOutline
      courseId={courseId}
      courseTitle={course.title}
      modules={modules}
      activities={activities}
      currentId={currentId}
      completed={completed}
      progress={progress}
      staff={staff}
      onSelect={select}
    />
  );

  const weekLocked = Boolean(lesson?.opensAt && new Date(lesson.opensAt) > new Date());
  const enrollLocked = Boolean(lesson?.contentLocked && !weekLocked);
  const isDone = lesson ? completed.has(lesson._id) : false;

  return (
    <div className="flex min-h-0 flex-1">
      <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-76 shrink-0 overflow-y-auto border-r border-border bg-surface lg:block">{outline}</aside>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 lg:hidden">
          <Button size="sm" variant="secondary" onClick={() => setOutlineOpen(true)}>
            Course outline
          </Button>
          {progress !== null && <span className="text-sm text-muted-foreground">{progress}% complete</span>}
        </div>

        <article className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
          {staff && (
            <Alert tone="info" className="mb-6">
              You&apos;re previewing this course as staff, so quizzes and progress are off.{" "}
              <Link href={`/admin/courses/${courseId}`} className="font-medium underline">Back to editing</Link>
            </Alert>
          )}
          {!enrollment && !staff && (
            <Alert tone="info" className="mb-6">
              You&apos;re previewing this course. <Link href={`/courses/${courseId}`} className="font-medium underline">Enroll</Link> to open every
              lesson and track your progress.
            </Alert>
          )}

          {!lesson && (
            <p className="text-muted-foreground">Choose an activity from the course outline.</p>
          )}

          {lesson && (
            <>
              <header className="mb-8">
                {module && (
                  <p className="text-sm text-muted-foreground">
                    {module.weekNumber ? `Week ${module.weekNumber}, ` : ""}
                    {module.title}
                  </p>
                )}
                <h1 className="mt-1 text-2xl font-semibold text-foreground">{lesson.title}</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {CONTENT_TYPE_LABELS[lesson.contentType] ?? lesson.contentType}
                  {lesson.estimatedDuration ? `, about ${lesson.estimatedDuration} minutes` : ""}
                  {isDone ? ", completed" : ""}
                </p>
              </header>

              {weekLocked ? (
                <div className="flex items-start gap-4 rounded-lg border border-border bg-surface p-5">
                  <Lock className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">This week opens on {formatOpening(lesson.opensAt!)}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Your cohort moves through the course week by week.</p>
                  </div>
                </div>
              ) : enrollLocked ? (
                <div className="flex items-start gap-4 rounded-lg border border-border bg-surface p-5">
                  <Lock className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">Enroll to open this lesson</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      If you&apos;re in a programme and this course is paused, check your payments on{" "}
                      <Link href="/my-programmes" className="underline">
                        Your programmes
                      </Link>
                      .
                    </p>
                    <ButtonLink className="mt-4" href={`/courses/${courseId}`} size="sm">
                      See enrollment options
                    </ButtonLink>
                  </div>
                </div>
              ) : (
                <>
                  <LessonContent key={lesson._id} lesson={lesson} />
                  <p className="mt-8 text-sm">
                    <Link href={`/discussions?courseId=${courseId}&lessonId=${lesson._id}`} className="text-muted-foreground underline underline-offset-4 hover:text-foreground">
                      Questions about this lesson
                    </Link>
                  </p>
                  {lesson.assessmentId && enrollment && (
                    <div className="mt-10 border-t border-border pt-8">
                      <LessonQuiz key={lesson.assessmentId} assessmentId={lesson.assessmentId} />
                    </div>
                  )}
                </>
              )}

              <footer className="mt-12 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  {previous && (
                    <Button variant="ghost" onClick={() => select(previous._id)}>
                      Previous lesson
                    </Button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {enrollment && !weekLocked && !enrollLocked && (
                    isDone ? (
                      <span className="inline-flex h-10 items-center gap-2 px-2 text-sm font-medium text-success">
                        <CheckCircle className="size-4" />
                        Completed
                      </span>
                    ) : (
                      <Button variant={next ? "secondary" : "primary"} loading={completing} onClick={complete}>
                        Mark as complete
                      </Button>
                    )
                  )}
                  {next && <Button onClick={() => select(next._id)}>Next lesson</Button>}
                </div>
              </footer>
            </>
          )}
        </article>
      </div>

      <Dialog open={outlineOpen} onClose={() => setOutlineOpen(false)} placement="left" padded={false} title="Course outline">
        {outline}
      </Dialog>
    </div>
  );
}
