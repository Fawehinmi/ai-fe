"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { toast } from "sonner";

const MDViewer = dynamic(
  () => import("@uiw/react-md-editor").then((mod) => mod.default.Markdown),
  { ssr: false }
);

import QuizPlayer from "@/components/QuizPlayer";

import {
  getStudentCourse,
  getMyEnrollment,
  getStudentCourseSections,
  getStudentSectionLessons,
  markLessonComplete,
  verifyEnrollment,
  type Course,
  type Enrollment,
} from "@/lib/api/student";

export default function LearnPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [sections, setSections] = useState<any[]>([]);
  const [lessonsMap, setLessonsMap] = useState<Record<string, any[]>>({});

  const [activeLesson, setActiveLesson] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [verifying, setVerifying] = useState(false);
  // Track which lessons the student just passed the quiz on (session-only, refreshing re-checks)
  const [quizPassedFor, setQuizPassedFor] = useState<Set<string>>(new Set());

  useEffect(() => {
    const reference = searchParams.get("reference") || searchParams.get("trxref");
    if (reference) {
      handlePaymentCallback(reference);
    } else {
      loadData();
    }
  }, [courseId]);

  async function handlePaymentCallback(reference: string) {
    setVerifying(true);
    try {
      await verifyEnrollment(courseId, reference);
      toast.success("Payment confirmed! Welcome to the course.");
      router.replace(`/learn/${courseId}`);
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Payment verification failed");
      router.push(`/courses/${courseId}`);
    } finally {
      setVerifying(false);
    }
  }

  async function loadData() {
    setLoading(true);
    try {
      const [cData, enrData, secData] = await Promise.all([
        getStudentCourse(courseId),
        getMyEnrollment(courseId),
        getStudentCourseSections(courseId),
      ]);

      if (!enrData) {
        toast.error("You must enroll in this course first.");
        router.push(`/courses/${courseId}`);
        return;
      }

      setCourse(cData);
      setEnrollment(enrData);
      setSections(secData);

      if (secData.length > 0) {
        const lPromises = secData.map((s) =>
          getStudentSectionLessons(s._id).catch(() => [])
        );
        const lResults = await Promise.all(lPromises);
        const lMap: Record<string, any[]> = {};
        secData.forEach((s, i) => {
          lMap[s._id] = lResults[i];
        });
        setLessonsMap(lMap);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load learning environment");
    } finally {
      setLoading(false);
    }
  }

  function getNextLesson(): any | null {
    if (!activeLesson) return null;
    for (let sIdx = 0; sIdx < sections.length; sIdx++) {
      const section = sections[sIdx];
      const lessons = lessonsMap[section._id] || [];
      const lIdx = lessons.findIndex((l) => l._id === activeLesson._id);
      if (lIdx !== -1) {
        if (lIdx < lessons.length - 1) return lessons[lIdx + 1];
        for (let nextSIdx = sIdx + 1; nextSIdx < sections.length; nextSIdx++) {
          const nextLessons = lessonsMap[sections[nextSIdx]._id] || [];
          if (nextLessons.length > 0) return nextLessons[0];
        }
        return null;
      }
    }
    return null;
  }

  /**
   * A lesson is "quiz-gated" when:
   * - It has an assessmentId
   * - It hasn't been completed yet
   * - The quiz hasn't been passed in this session
   */
  function isQuizGated(lesson: any): boolean {
    if (!lesson?.assessmentId) return false;
    if ((enrollment?.completedLessons || []).includes(lesson._id)) return false;
    return !quizPassedFor.has(lesson._id);
  }

  async function handleMarkComplete() {
    if (!activeLesson || !enrollment) return;
    setMarking(true);
    try {
      const updated = await markLessonComplete(courseId, activeLesson._id);
      setEnrollment(updated);
      toast.success("Lesson completed!");
      const nextLesson = getNextLesson();
      if (nextLesson) setActiveLesson(nextLesson);
    } catch {
      toast.error("Failed to update progress");
    } finally {
      setMarking(false);
    }
  }

  function handleQuizPassed(lessonId: string) {
    setQuizPassedFor((prev) => new Set([...prev, lessonId]));
  }

  if (verifying) {
    return (
      <div className="flex flex-col items-center justify-center py-24 h-[calc(100vh-8rem)] gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
        <p className="text-slate-400 text-sm font-medium">Confirming your payment…</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 h-[calc(100vh-8rem)]">
        <div className="w-8 h-8 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
      </div>
    );
  }

  if (!course || !enrollment) return null;

  const completedIds = new Set(enrollment.completedLessons || []);

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-6">
      {/* ── Syllabus Sidebar ─────────────────────────────────────── */}
      <div className="w-full lg:w-80 shrink-0 flex flex-col bg-slate-900/60 border border-slate-800/80 rounded-2xl overflow-hidden h-full">
        <div className="p-5 border-b border-slate-800/80 bg-slate-900/80">
          <h2 className="font-bold text-white text-lg line-clamp-1">{course.title}</h2>
          <div className="mt-3">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
              <span>Your Progress</span>
              <span className="text-brand-400">{enrollment.progressPercentage}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-500 rounded-full transition-all duration-500"
                style={{ width: `${enrollment.progressPercentage}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-3">
          {sections.map((section, sIdx) => {
            const lessons = lessonsMap[section._id] || [];
            return (
              <div key={section._id} className="space-y-1">
                <h3 className="px-2 py-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Section {sIdx + 1}: {section.title}
                </h3>
                {lessons.map((lesson) => {
                  const isCompleted = completedIds.has(lesson._id);
                  const isActive = activeLesson?._id === lesson._id;
                  const hasQuiz = !!lesson.assessmentId;

                  return (
                    <button
                      key={lesson._id}
                      onClick={() => setActiveLesson(lesson)}
                      className={`w-full text-left flex items-start gap-3 px-3 py-2.5 rounded-xl transition-all ${
                        isActive
                          ? "bg-brand-600/20 border border-brand-500/30 text-white"
                          : "hover:bg-slate-800/50 text-slate-400 hover:text-slate-200 border border-transparent"
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {isCompleted ? (
                          <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                            <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                          </div>
                        ) : (
                          <div className={`w-4 h-4 rounded-full border-2 ${isActive ? "border-brand-400" : "border-slate-600"}`} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm font-semibold truncate ${isActive ? "text-brand-300" : ""}`}>
                          {lesson.title}
                        </div>
                        <div className="text-[10px] uppercase tracking-wider mt-1 opacity-70 flex items-center gap-1.5">
                          {lesson.contentType === "video" ? (
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                              <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          ) : (
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          )}
                          {lesson.contentType}
                          {hasQuiz && (
                            <span className="text-brand-400 font-bold">· Quiz</span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Main Content ─────────────────────────────────────────── */}
      <div className="flex-1 bg-slate-900/40 border border-slate-800/60 rounded-2xl overflow-hidden flex flex-col min-w-0 h-full">
        {activeLesson ? (
          <>
            <div className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar">
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-6 tracking-tight">
                {activeLesson.title}
              </h1>

              {/* Video */}
              {activeLesson.contentType === "video" && activeLesson.videoUrl && (
                <div className="aspect-video w-full bg-black rounded-xl overflow-hidden mb-8 border border-slate-800/80 shadow-2xl">
                  <video
                    src={activeLesson.videoUrl}
                    controls
                    className="w-full h-full"
                    controlsList="nodownload"
                  />
                </div>
              )}

              {/* Text / Markdown */}
              {activeLesson.textContent && (
                <div
                  className="prose prose-invert prose-slate max-w-none prose-headings:text-white prose-p:text-slate-300 prose-a:text-brand-400 hover:prose-a:text-brand-300 bg-transparent p-0"
                  data-color-mode="dark"
                >
                  <MDViewer
                    source={activeLesson.textContent}
                    style={{ backgroundColor: "transparent" }}
                  />
                </div>
              )}

              {/* File download */}
              {activeLesson.contentType === "file" && activeLesson.fileUrl && (
                <div className="mt-8 p-6 border border-slate-800/80 bg-slate-900/60 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center">
                      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">Download Resource</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Supplemental material for this lesson</p>
                    </div>
                  </div>
                  <a
                    href={activeLesson.fileUrl}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-lg transition-colors border border-slate-700"
                  >
                    Download File
                  </a>
                </div>
              )}

              {/* ── Quiz Player ───────────────────────────────────── */}
              {activeLesson.assessmentId && (
                <QuizPlayer
                  key={activeLesson.assessmentId}
                  assessmentId={activeLesson.assessmentId}
                  onPassed={
                    !completedIds.has(activeLesson._id)
                      ? () => handleQuizPassed(activeLesson._id)
                      : undefined
                  }
                />
              )}
            </div>

            {/* ── Completion bar ───────────────────────────────────── */}
            <div className="p-6 border-t border-slate-800/80 bg-slate-900/90 flex justify-between items-center shrink-0">
              <div className="text-sm text-slate-400">
                {completedIds.has(activeLesson._id) ? (
                  <span className="flex items-center gap-2 text-emerald-400 font-medium">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    Lesson Completed
                  </span>
                ) : isQuizGated(activeLesson) ? (
                  <span className="flex items-center gap-1.5 text-amber-400 text-xs font-medium">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    </svg>
                    Pass the quiz above to complete this lesson
                  </span>
                ) : (
                  <span>Ready to move on?</span>
                )}
              </div>

              {!completedIds.has(activeLesson._id) && !isQuizGated(activeLesson) && (
                <button
                  onClick={handleMarkComplete}
                  disabled={marking}
                  className="px-6 py-2.5 bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold rounded-xl transition-colors shadow-lg shadow-brand-500/20 disabled:opacity-70 flex items-center gap-2"
                >
                  {marking ? (
                    <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <>
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                      Mark as Complete
                    </>
                  )}
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
            <svg className="w-16 h-16 mb-4 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <p>Select a lesson from the syllabus to begin learning.</p>
          </div>
        )}
      </div>
    </div>
  );
}
