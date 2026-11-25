"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { CourseThumb } from "@/components/courses/CourseThumb";
import {
  Alert,
  Badge,
  Button,
  ButtonLink,
  Card,
  CardHeader,
  ErrorState,
  PageLoader,
  PathStep,
  PathSteps,
  Progress,
  useErrorDialog,
} from "@/components/ui";
import { Award, CheckCircle, ChevronDown, ChevronLeft, Clock, FileText, ListChecks, Lock, Paperclip, PlayCircle } from "@/components/ui/icons";
import {
  enrollInCourse,
  getCourseEligibility,
  getCoursePrerequisites,
  getMyEnrollment,
  getStudentCourse,
  getStudentCourseSections,
  getStudentSectionLessons,
  initializePayment,
  type Course,
  type Enrollment,
  type EnrollmentEligibility,
  type PrerequisiteChainResult,
  type Skill,
} from "@/lib/api/student";
import { formatPrice, plural, refField } from "@/lib/utils";

interface Section {
  _id: string;
  title: string;
}

interface LessonSummary {
  _id: string;
  title: string;
  contentType?: "video" | "text" | "file";
  textContent?: string;
  estimatedDuration?: number;
  isFree?: boolean;
  assessmentId?: string;
}

interface CourseData {
  course: Course;
  enrollment: Enrollment | null;
  sections: Section[];
  lessons: Record<string, LessonSummary[]>;
  eligibility: EnrollmentEligibility | null;
  prerequisites: PrerequisiteChainResult | null;
}

function lessonIcon(type?: string) {
  if (type === "video") return PlayCircle;
  if (type === "file") return Paperclip;
  return FileText;
}

function plainPreview(markdown: string) {
  return markdown.replace(/[#>*_`~\[\]()!|-]/g, " ").replace(/\s+/g, " ").trim();
}

export default function CourseDetailsPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const router = useRouter();
  const showError = useErrorDialog();
  const [data, setData] = useState<CourseData | null>(null);
  const [failed, setFailed] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  const load = useCallback(async () => {
    try {
      const [course, enrollment, sections, eligibility, prerequisites] = await Promise.all([
        getStudentCourse(courseId),
        getMyEnrollment(courseId).catch(() => null),
        getStudentCourseSections(courseId).catch(() => [] as Section[]),
        getCourseEligibility(courseId).catch(() => null),
        getCoursePrerequisites(courseId).catch(() => null),
      ]);
      const sectionList = sections as Section[];
      const lessonLists = await Promise.all(
        sectionList.map((section) => getStudentSectionLessons(section._id).catch(() => [] as LessonSummary[]))
      );
      const lessons = Object.fromEntries(sectionList.map((section, index) => [section._id, lessonLists[index] as LessonSummary[]]));
      setData({ course, enrollment, sections: sectionList, lessons, eligibility, prerequisites });
    } catch {
      setFailed(true);
    }
  }, [courseId]);

  useEffect(() => {
    load();
  }, [load]);

  async function enroll() {
    if (!data) return;
    const { course } = data;
    setEnrolling(true);
    try {
      if (course.price > 0) {
        const payment = await initializePayment(course._id, `${window.location.origin}/learn/${course._id}`);
        if (!payment.authorization_url) throw new Error("The payment page didn't open. Try again in a moment.");
        window.location.href = payment.authorization_url;
        return;
      }
      await enrollInCourse(course._id);
      toast.success(`Enrolled in ${course.title}`);
      router.push(`/learn/${course._id}`);
    } catch (error) {
      setEnrolling(false);
      showError({ title: course.price > 0 ? "Payment didn't start" : "You weren't enrolled", error });
    }
  }

  if (failed) {
    return (
      <Card>
        <ErrorState
          title="This course didn't load"
          description="It may have been removed, or your connection dropped."
          onRetry={() => {
            setFailed(false);
            load();
          }}
        />
        <div className="-mt-6 pb-8 text-center">
          <Link href="/courses" className="text-sm font-medium text-primary hover:underline">
            Back to all courses
          </Link>
        </div>
      </Card>
    );
  }

  if (!data) return <PageLoader />;

  const { course, enrollment, sections, lessons, eligibility, prerequisites } = data;
  const enrolled = Boolean(enrollment);
  const locked = !enrolled && eligibility !== null && !eligibility.allowed;
  const missingIds = new Set((eligibility?.missingSkills ?? []).map((skill) => skill._id));
  const required = (course.requiredSkills ?? []) as Skill[];
  const granted = (course.grantedSkills ?? []) as Skill[];
  const lessonCount = sections.reduce((count, section) => count + (lessons[section._id]?.length ?? 0), 0);
  const level = refField(course.levelId, "name");
  const chain = prerequisites?.chain ?? [];
  const progress = enrollment?.progressPercentage ?? 0;

  return (
    <>
      <Link
        href="/courses"
        className="mb-6 inline-flex items-center gap-1 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft />
        All courses
      </Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
        {/* Enrollment panel: first on phones, right column on desktop */}
        <aside className="lg:col-start-2 lg:row-start-1">
          <Card padding="none" className="overflow-hidden lg:sticky lg:top-24">
            <CourseThumb src={course.thumbnail} className="aspect-video" />
            <div className="space-y-4 p-5">
              <p className="text-xl font-semibold text-foreground">{formatPrice(course.price)}</p>

              {enrolled ? (
                <>
                  <div className="flex items-center gap-3">
                    <Progress value={progress} label="Course progress" />
                    <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{progress}%</span>
                  </div>
                  <ButtonLink href={`/learn/${course._id}`} fullWidth size="lg">
                    {progress > 0 ? "Continue learning" : "Start learning"}
                  </ButtonLink>
                </>
              ) : locked ? (
                <>
                  <Alert tone="warning" title="Locked">
                    Master {plural(missingIds.size, "more skill")} to enroll.
                  </Alert>
                  {chain.length > 0 && (
                    <ButtonLink href="#unlock" variant="secondary" fullWidth>
                      See how to unlock
                    </ButtonLink>
                  )}
                </>
              ) : (
                <>
                  <Button fullWidth size="lg" loading={enrolling} onClick={enroll}>
                    {course.price > 0 ? `Enroll for ${formatPrice(course.price)}` : "Enroll for free"}
                  </Button>
                  {required.length > 0 && <p className="text-sm text-muted-foreground">You have every skill this course needs.</p>}
                </>
              )}

              <ul className="space-y-1.5 border-t border-border pt-4 text-sm text-muted-foreground">
                <li>{plural(lessonCount, "lesson")}</li>
                <li>{plural(sections.length, "section")}</li>
              </ul>
            </div>
          </Card>
        </aside>

        <div className="min-w-0 space-y-10 lg:col-start-1 lg:row-start-1">
          <header>
            <div className="flex flex-wrap items-center gap-2">
              {level && <Badge>{level}</Badge>}
              {enrolled && <Badge tone="primary">Enrolled</Badge>}
              {locked && (
                <Badge tone="warning" icon={<Lock className="size-3" />}>
                  Locked
                </Badge>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">{course.title}</h1>
            {course.description && <p className="mt-3 max-w-2xl text-base text-muted-foreground">{course.description}</p>}
          </header>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card padding="sm">
              <h2 className="text-sm font-semibold text-foreground">Skills you need</h2>
              {required.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">None. Anyone can take this course.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {required.map((skill) => {
                    const missing = missingIds.has(skill._id);
                    return (
                      <li key={skill._id} className="flex items-center gap-2 text-sm">
                        {missing ? <Lock className="text-warning" /> : <CheckCircle className="text-success" />}
                        <span className="text-foreground">{skill.name}</span>
                        <span className="sr-only">{missing ? "(not mastered yet)" : "(mastered)"}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
            <Card padding="sm">
              <h2 className="text-sm font-semibold text-foreground">Skills you&apos;ll learn</h2>
              {granted.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">No skills are linked to this course yet.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {granted.map((skill) => (
                    <li key={skill._id} className="flex items-center gap-2 text-sm">
                      <Award className="text-primary" />
                      <span className="text-foreground">{skill.name}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {locked && (
            <section id="unlock" className="scroll-mt-24">
              {chain.length > 0 ? (
                <Card>
                  <CardHeader title="How to unlock this course" description="Complete these courses in order. Each one teaches skills you're missing." />
                  <PathSteps className="mt-6" label="Courses to complete first">
                    {chain.map((step, index) => (
                      <PathStep key={step.course._id} status={index === 0 ? "current" : "upcoming"}>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <p className="font-medium leading-6 text-foreground">{step.course.title}</p>
                            <p className="mt-0.5 text-sm text-muted-foreground">
                              Teaches {step.unlocksSkills.map((skill) => skill.name).join(", ")}
                            </p>
                          </div>
                          <ButtonLink href={`/courses/${step.course._id}`} size="sm" variant="secondary">
                            View course
                          </ButtonLink>
                        </div>
                      </PathStep>
                    ))}
                    <PathStep status="goal">
                      <p className="font-medium leading-6 text-foreground">{course.title}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">Unlocked once you finish the courses above</p>
                    </PathStep>
                  </PathSteps>
                </Card>
              ) : (
                <Alert tone="info" title="No path available yet">
                  No published course teaches the missing skills right now. Check back later.
                </Alert>
              )}
            </section>
          )}

          <section aria-labelledby="content-heading">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="content-heading" className="text-lg font-semibold text-foreground">
                Course content
              </h2>
              <span className="text-sm text-muted-foreground">
                {plural(lessonCount, "lesson")} in {plural(sections.length, "section")}
              </span>
            </div>

            {sections.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">Lessons for this course haven&apos;t been published yet.</p>
            ) : (
              <div className="mt-4 divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
                {sections.map((section, index) => {
                  const sectionLessons = lessons[section._id] ?? [];
                  return (
                    <details key={section._id} className="group" open={index === 0}>
                      <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4 hover:bg-muted/50 [&::-webkit-details-marker]:hidden">
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium text-foreground">{section.title}</span>
                          <span className="block text-sm text-muted-foreground">{plural(sectionLessons.length, "lesson")}</span>
                        </span>
                        <ChevronDown className="size-5 text-muted-foreground transition-transform group-open:rotate-180" />
                      </summary>
                      {sectionLessons.length === 0 ? (
                        <p className="border-t border-border px-5 py-4 text-sm text-muted-foreground">No lessons in this section yet.</p>
                      ) : (
                        <ul className="divide-y divide-border border-t border-border">
                          {sectionLessons.map((lesson) => {
                            const Icon = lessonIcon(lesson.contentType);
                            const preview = lesson.contentType === "text" && lesson.textContent ? plainPreview(lesson.textContent) : "";
                            return (
                              <li key={lesson._id} className="flex items-start gap-3 px-5 py-3.5">
                                <Icon className="mt-0.5 size-[18px] text-muted-foreground" />
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium text-foreground">{lesson.title}</p>
                                  {preview && <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{preview}</p>}
                                </div>
                                <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                                  {lesson.isFree && <Badge tone="success">Free preview</Badge>}
                                  {lesson.assessmentId && (
                                    <Badge icon={<ListChecks className="size-3" />}>Quiz</Badge>
                                  )}
                                  {lesson.estimatedDuration ? (
                                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                      <Clock className="size-3.5" />
                                      {lesson.estimatedDuration} min
                                    </span>
                                  ) : null}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </details>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
