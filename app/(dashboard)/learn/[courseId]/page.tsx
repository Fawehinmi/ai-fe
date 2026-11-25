"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import QuizPlayer from "@/components/QuizPlayer";
import { useTheme } from "@/components/theme/use-theme";
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  Dialog,
  EmptyState,
  ErrorState,
  IconButton,
  PageLoader,
  PathStep,
  PathSteps,
  Progress,
  Skeleton,
  Spinner,
  buttonClasses,
  useErrorDialog,
} from "@/components/ui";
import { BookOpen, Check, CheckCircle, ChevronLeft, Clock, Download, FileText, ListChecks, Lock, Paperclip, PlayCircle } from "@/components/ui/icons";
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
import { siteConfig } from "@/lib/site-config";
import { cn, errorMessage, plural } from "@/lib/utils";

const MarkdownViewer = dynamic(() => import("@uiw/react-md-editor").then((mod) => mod.default.Markdown), {
  ssr: false,
  loading: () => (
    <div className="space-y-3">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  ),
});

interface Section {
  _id: string;
  title: string;
}

interface Lesson {
  _id: string;
  title: string;
  contentType: "video" | "text" | "file";
  videoUrl?: string;
  textContent?: string;
  fileUrl?: string;
  estimatedDuration?: number;
  assessmentId?: string;
}

const typeLabels: Record<Lesson["contentType"], string> = { video: "Video", text: "Reading", file: "Resource" };
const typeIcons = { video: PlayCircle, text: FileText, file: Paperclip };

function fileNameFrom(url: string) {
  const last = url.split("/").pop()?.split("?")[0] ?? "";
  try {
    return decodeURIComponent(last) || "Lesson file";
  } catch {
    return last || "Lesson file";
  }
}

export default function LearnPage({ params }: { params: Promise<{ courseId: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <LearnContent params={params} />
    </Suspense>
  );
}

function LearnContent({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const showError = useErrorDialog();
  const { theme } = useTheme();

  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [lessonsMap, setLessonsMap] = useState<Record<string, Lesson[]>>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [status, setStatus] = useState<"verifying" | "loading" | "ready" | "failed">("loading");
  const [marking, setMarking] = useState(false);
  const [quizPassed, setQuizPassed] = useState<Set<string>>(() => new Set());
  const [syllabusOpen, setSyllabusOpen] = useState(false);
  const startedFor = useRef<string | null>(null);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const [courseData, enrollmentData, sectionData] = await Promise.all([
        getStudentCourse(courseId),
        getMyEnrollment(courseId),
        getStudentCourseSections(courseId),
      ]);
      if (!enrollmentData) {
        showError({ title: "You're not enrolled in this course", message: "Enroll from the course page to start learning." });
        router.replace(`/courses/${courseId}`);
        return;
      }
      const sectionList = sectionData as Section[];
      const lists = await Promise.all(sectionList.map((section) => getStudentSectionLessons(section._id).catch(() => [])));
      const map: Record<string, Lesson[]> = Object.fromEntries(sectionList.map((section, index) => [section._id, lists[index] as Lesson[]]));
      const ordered = sectionList.flatMap((section) => map[section._id] ?? []);
      const done = new Set(enrollmentData.completedLessons ?? []);

      setCourse(courseData);
      setEnrollment(enrollmentData);
      setSections(sectionList);
      setLessonsMap(map);
      // Open at the first unfinished lesson
      setActiveId((ordered.find((item) => !done.has(item._id)) ?? ordered[0])?._id ?? null);
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  }, [courseId, router, showError]);

  useEffect(() => {
    if (startedFor.current === courseId) return;
    startedFor.current = courseId;

    const reference = searchParams.get("reference") ?? searchParams.get("trxref");
    if (!reference) {
      load();
      return;
    }

    // Returning from the payment page: confirm the payment first.
    (async () => {
      setStatus("verifying");
      try {
        await verifyEnrollment(courseId, reference);
        toast.success("Payment confirmed. Welcome to the course.");
        router.replace(`/learn/${courseId}`);
        await load();
      } catch (error) {
        showError({
          title: "Your payment wasn't confirmed",
          message: `${errorMessage(error)} If you were charged, email ${siteConfig.contactEmail} with reference ${reference}.`,
        });
        router.replace(`/courses/${courseId}`);
      }
    })();
  }, [courseId, load, router, searchParams, showError]);

  const ordered = useMemo(() => sections.flatMap((section) => lessonsMap[section._id] ?? []), [sections, lessonsMap]);
  const completed = useMemo(() => new Set(enrollment?.completedLessons ?? []), [enrollment]);

  const handleQuizPassed = useCallback((lessonId: string) => {
    setQuizPassed((current) => (current.has(lessonId) ? current : new Set(current).add(lessonId)));
  }, []);

  if (status === "verifying") {
    return (
      <div role="status" className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-20 text-center">
        <Spinner className="size-7 text-primary" />
        <p className="text-lg font-semibold text-foreground">Confirming your payment</p>
        <p className="text-sm text-muted-foreground">Keep this page open. It only takes a moment.</p>
      </div>
    );
  }

  if (status === "loading") return <PageLoader label="Loading your course" />;

  if (status === "failed" || !course || !enrollment) {
    return (
      <div className="page-width py-10">
        <Card>
          <ErrorState title="This course didn't load" onRetry={load} />
        </Card>
      </div>
    );
  }

  if (ordered.length === 0) {
    return (
      <div className="page-width py-10">
        <Card>
          <EmptyState
            icon={<BookOpen className="size-5" />}
            title="This course has no lessons yet"
            description="Lessons appear here as soon as they're published."
            action={<ButtonLink href="/dashboard" variant="secondary">Back to dashboard</ButtonLink>}
          />
        </Card>
      </div>
    );
  }

  const activeIndex = ordered.findIndex((item) => item._id === activeId);
  const lesson = activeIndex >= 0 ? ordered[activeIndex] : ordered[0];
  const previous = activeIndex > 0 ? ordered[activeIndex - 1] : null;
  const next = activeIndex >= 0 && activeIndex < ordered.length - 1 ? ordered[activeIndex + 1] : null;
  const completedCount = ordered.filter((item) => completed.has(item._id)).length;
  const progress = enrollment.progressPercentage ?? Math.round((completedCount / ordered.length) * 100);
  const courseDone = enrollment.status === "COMPLETED" || completedCount === ordered.length;
  const firstUnfinished = ordered.find((item) => !completed.has(item._id)) ?? null;
  const section = sections.find((item) => (lessonsMap[item._id] ?? []).some((entry) => entry._id === lesson._id));

  const isComplete = completed.has(lesson._id);
  const isGated = Boolean(lesson.assessmentId) && !isComplete && !quizPassed.has(lesson._id);

  function select(target: Lesson) {
    setActiveId(target._id);
    setSyllabusOpen(false);
    window.scrollTo({ top: 0 });
  }

  async function markComplete() {
    setMarking(true);
    try {
      const updated = await markLessonComplete(courseId, lesson._id);
      setEnrollment(updated);
      toast.success("Lesson complete");
    } catch (error) {
      showError({ title: "Your progress wasn't saved", error, actionLabel: "Try again", onAction: markComplete });
    } finally {
      setMarking(false);
    }
  }

  const syllabus = (
    <Syllabus sections={sections} lessonsMap={lessonsMap} completed={completed} activeId={lesson._id} onSelect={select} />
  );

  const progressSummary = (
    <div className="flex items-center gap-3">
      <Progress value={progress} label="Course progress" />
      <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{progress}%</span>
    </div>
  );

  const TypeIcon = typeIcons[lesson.contentType] ?? FileText;
  const hasContent = Boolean(
    (lesson.contentType === "video" && lesson.videoUrl) || lesson.textContent || (lesson.contentType === "file" && lesson.fileUrl)
  );

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {/* Syllabus on desktop */}
      <aside className="hidden w-80 shrink-0 flex-col border-r border-border bg-surface lg:sticky lg:top-16 lg:flex lg:h-[calc(100dvh-4rem)] lg:self-start">
        <div className="border-b border-border p-5">
          <Link href={`/courses/${course._id}`} className="line-clamp-2 font-semibold text-foreground hover:text-primary">
            {course.title}
          </Link>
          <p className="mt-1 text-sm text-muted-foreground">
            {completedCount} of {plural(ordered.length, "lesson")} complete
          </p>
          <div className="mt-3">{progressSummary}</div>
        </div>
        <div className="scroll-area flex-1 px-5 py-5">{syllabus}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Course bar on phones and tablets */}
        <div className="sticky top-16 z-10 flex items-center gap-3 border-b border-border bg-surface px-4 py-3 sm:px-6 lg:hidden">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">{course.title}</p>
            <p className="text-xs text-muted-foreground">
              {completedCount} of {plural(ordered.length, "lesson")} complete
            </p>
          </div>
          <Button variant="secondary" size="sm" icon={<ListChecks />} onClick={() => setSyllabusOpen(true)}>
            Lessons
          </Button>
        </div>

        <article className="flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
          <div className="mx-auto max-w-3xl">
            {section && <p className="text-sm text-muted-foreground">{section.title}</p>}
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{lesson.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <TypeIcon />
                {typeLabels[lesson.contentType] ?? "Lesson"}
              </span>
              {lesson.estimatedDuration ? (
                <span className="inline-flex items-center gap-1.5">
                  <Clock />
                  {lesson.estimatedDuration} min
                </span>
              ) : null}
              <span>
                Lesson {activeIndex + 1} of {ordered.length}
              </span>
            </div>

            <div className="mt-8 space-y-8">
              {lesson.contentType === "video" && lesson.videoUrl && (
                <video
                  key={lesson._id}
                  src={lesson.videoUrl}
                  controls
                  controlsList="nodownload"
                  className="aspect-video w-full rounded-lg border border-border bg-black"
                />
              )}

              {lesson.textContent && (
                <div className="lesson-content" data-color-mode={theme}>
                  <MarkdownViewer source={lesson.textContent} style={{ backgroundColor: "transparent" }} />
                </div>
              )}

              {lesson.contentType === "file" && lesson.fileUrl && (
                <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <span className="grid size-11 shrink-0 place-items-center rounded-md bg-primary-soft text-primary">
                    <Paperclip className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">{fileNameFrom(lesson.fileUrl)}</p>
                    <p className="text-sm text-muted-foreground">Resource for this lesson</p>
                  </div>
                  <a href={lesson.fileUrl} target="_blank" rel="noreferrer" download className={buttonClasses({ variant: "secondary" })}>
                    <Download />
                    Download
                  </a>
                </Card>
              )}

              {!hasContent && <Alert tone="info">This lesson doesn&apos;t have any content yet.</Alert>}

              {lesson.assessmentId && (
                <QuizPlayer key={lesson.assessmentId} assessmentId={lesson.assessmentId} onPassed={() => handleQuizPassed(lesson._id)} />
              )}

              {courseDone && !next && (
                <Alert tone="success" title="You've finished this course">
                  Every lesson is complete. Your new skills now count towards other courses.
                </Alert>
              )}
            </div>
          </div>
        </article>

        {/* Completion bar */}
        <div className="sticky bottom-0 z-10 border-t border-border bg-surface">
          <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 sm:px-8 lg:px-0">
            <div className="min-w-0 flex-1 text-sm">
              {isComplete ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-success">
                  <CheckCircle />
                  Completed
                </span>
              ) : isGated ? (
                <span className="inline-flex items-center gap-1.5 text-warning">
                  <Lock />
                  Pass the quiz to complete
                </span>
              ) : (
                <span className="hidden text-muted-foreground sm:inline">Finished this lesson?</span>
              )}
            </div>

            <IconButton label="Previous lesson" icon={<ChevronLeft />} variant="secondary" disabled={!previous} onClick={() => previous && select(previous)} />

            {!isComplete && !isGated ? (
              <Button icon={<Check />} loading={marking} onClick={markComplete}>
                Mark complete
              </Button>
            ) : next ? (
              <Button onClick={() => select(next)}>Next lesson</Button>
            ) : firstUnfinished && firstUnfinished._id !== lesson._id ? (
              <Button onClick={() => select(firstUnfinished)}>Next unfinished lesson</Button>
            ) : (
              <ButtonLink href="/dashboard">Back to dashboard</ButtonLink>
            )}
          </div>
        </div>
      </div>

      {/* Syllabus drawer on phones and tablets */}
      <Dialog open={syllabusOpen} onClose={() => setSyllabusOpen(false)} placement="right" size="sm" title="Lessons" description={progressSummary}>
        {syllabus}
      </Dialog>
    </div>
  );
}

interface SyllabusProps {
  sections: Section[];
  lessonsMap: Record<string, Lesson[]>;
  completed: Set<string>;
  activeId: string;
  onSelect: (lesson: Lesson) => void;
}

/** The course as a skill path: done, current and upcoming lessons. */
function Syllabus({ sections, lessonsMap, completed, activeId, onSelect }: SyllabusProps) {
  return (
    <div className="space-y-7">
      {sections.map((section) => {
        const list = lessonsMap[section._id] ?? [];
        if (list.length === 0) return null;
        const doneInSection = list.filter((item) => completed.has(item._id)).length;
        return (
          <section key={section._id} aria-label={section.title}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-semibold text-foreground">{section.title}</h2>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {doneInSection}/{list.length}
              </span>
            </div>
            <PathSteps className="mt-3">
              {list.map((item) => {
                const active = item._id === activeId;
                const Icon = typeIcons[item.contentType] ?? FileText;
                return (
                  <PathStep key={item._id} size="sm" status={completed.has(item._id) ? "done" : active ? "current" : "upcoming"}>
                    <button
                      type="button"
                      onClick={() => onSelect(item)}
                      aria-current={active ? "step" : undefined}
                      className={cn(
                        "w-full rounded-sm text-left text-sm leading-5 transition-colors",
                        active ? "font-semibold text-primary" : "text-foreground hover:text-primary"
                      )}
                    >
                      {item.title}
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-normal text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Icon className="size-3.5" />
                          {typeLabels[item.contentType] ?? "Lesson"}
                        </span>
                        {item.estimatedDuration ? <span>{item.estimatedDuration} min</span> : null}
                        {item.assessmentId && (
                          <span className="inline-flex items-center gap-1">
                            <ListChecks className="size-3.5" />
                            Quiz
                          </span>
                        )}
                      </span>
                    </button>
                  </PathStep>
                );
              })}
            </PathSteps>
          </section>
        );
      })}
    </div>
  );
}
