"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { use, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { CourseThumb } from "@/components/courses/CourseThumb";
import {
  Alert,
  BackLink,
  Button,
  ButtonLink,
  Card,
  CardHeader,
  ErrorState,
  PageLoader,
  Panel,
  PanelBar,
  PathStep,
  PathSteps,
  useErrorDialog,
} from "@/components/ui";
import { Check, ChevronDown, FileText, Lock, Paperclip, PlayCircle } from "@/components/ui/icons";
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
import { isStaff, rolesOf } from "@/lib/roles";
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
  const staff = isStaff(rolesOf(useSession().data));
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
      <BackLink href={staff ? `/admin/courses/${course._id}` : "/courses"}>{staff ? "Back to editing" : "All courses"}</BackLink>

      <Panel aria-label={course.title}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-panel-muted">
              {[level, plural(lessonCount, "lesson"), enrolled ? "Enrolled" : null].filter(Boolean).join(", ")}
            </p>
            <h1 className="mt-1 text-2xl font-semibold">{course.title}</h1>
            {course.description && <p className="mt-2 max-w-2xl text-panel-muted">{course.description}</p>}
          </div>
          {course.thumbnail && <CourseThumb src={course.thumbnail} className="aspect-video w-full rounded-lg sm:w-56" />}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-4">
          {staff ? (
            <>
              <ButtonLink href={`/learn/${course._id}`} size="lg" variant="panel">
                Preview lessons
              </ButtonLink>
              <p className="text-sm text-panel-muted">Learners see an enroll button here. Price: {formatPrice(course.price)}</p>
            </>
          ) : enrolled ? (
            <>
              <ButtonLink href={`/learn/${course._id}`} size="lg" variant="panel">
                {progress > 0 ? "Continue learning" : "Start learning"}
              </ButtonLink>
              <div className="flex min-w-48 flex-1 items-center gap-3 sm:max-w-xs">
                <PanelBar value={progress} label="Course progress" className="flex-1" />
                <span className="shrink-0 text-sm tabular-nums text-panel-muted">{progress}% complete</span>
              </div>
            </>
          ) : locked ? (
            <>
              {chain.length > 0 && (
                <ButtonLink href="#unlock" size="lg" variant="panel">
                  See how to unlock
                </ButtonLink>
              )}
              <p className="flex items-center gap-2 text-sm">
                <Lock className="text-panel-muted" />
                Master {plural(missingIds.size, "more skill")} to enroll
              </p>
            </>
          ) : (
            <>
              <Button size="lg" variant="panel" loading={enrolling} onClick={enroll}>
                {course.price > 0 ? `Enroll for ${formatPrice(course.price)}` : "Enroll for free"}
              </Button>
              {required.length > 0 && <p className="text-sm text-panel-muted">You have every skill this course needs</p>}
            </>
          )}
          {locked && <span className="text-sm tabular-nums text-panel-muted">{formatPrice(course.price)}</span>}
        </div>
      </Panel>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <aside className="space-y-8 lg:col-start-2 lg:row-start-1">
          <section>
            <h2 className="text-base font-semibold text-foreground">Skills you&apos;ll learn</h2>
            {granted.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No skills are linked to this course yet.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm text-foreground">
                {granted.map((skill) => (
                  <li key={skill._id}>{skill.name}</li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2 className="text-base font-semibold text-foreground">Skills you need</h2>
            {required.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">None. Anyone can take this course.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {required.map((skill) => {
                  const missing = missingIds.has(skill._id);
                  return (
                    <li key={skill._id} className="flex items-center gap-2 text-sm">
                      {missing ? <Lock className="text-muted-foreground" /> : <Check className="text-success" />}
                      <span className="text-foreground">{skill.name}</span>
                      <span className="sr-only">{missing ? "(not mastered yet)" : "(mastered)"}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </aside>

        <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-1">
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
              <h2 id="content-heading" className="text-base font-semibold text-foreground">
                Course content
              </h2>
              <span className="text-sm text-muted-foreground">
                {plural(lessonCount, "lesson")} in {plural(sections.length, "section")}
              </span>
            </div>

            {sections.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">Lessons for this course haven&apos;t been published yet.</p>
            ) : (
              <div className="mt-3 divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
                {sections.map((section, index) => {
                  const sectionLessons = lessons[section._id] ?? [];
                  return (
                    <details key={section._id} className="group" open={index === 0}>
                      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 hover:bg-muted focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium text-foreground">{section.title}</span>
                          <span className="block text-sm text-muted-foreground">{plural(sectionLessons.length, "lesson")}</span>
                        </span>
                        <ChevronDown className="size-5 text-muted-foreground transition-transform group-open:rotate-180" />
                      </summary>
                      {sectionLessons.length === 0 ? (
                        <p className="border-t border-border px-4 py-3 text-sm text-muted-foreground">No lessons in this section yet.</p>
                      ) : (
                        <ul className="divide-y divide-border border-t border-border">
                          {sectionLessons.map((lesson) => {
                            const Icon = lessonIcon(lesson.contentType);
                            const preview = lesson.contentType === "text" && lesson.textContent ? plainPreview(lesson.textContent) : "";
                            return (
                              <li key={lesson._id} className="flex items-start gap-3 px-4 py-3">
                                <Icon className="mt-0.5 size-[18px] text-muted-foreground" />
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm text-foreground">{lesson.title}</p>
                                  {preview && <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{preview}</p>}
                                </div>
                                <span className="shrink-0 text-right text-sm tabular-nums text-muted-foreground">
                                  {[lesson.isFree ? "Free preview" : null, lesson.assessmentId ? "Quiz" : null, lesson.estimatedDuration ? `${lesson.estimatedDuration} min` : null]
                                    .filter(Boolean)
                                    .join(", ")}
                                </span>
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
