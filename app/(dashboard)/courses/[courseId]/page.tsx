"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  getStudentCourse,
  getMyEnrollment,
  enrollInCourse,
  initializePayment,
  getStudentCourseSections,
  getStudentSectionLessons,
  getCourseEligibility,
  getCoursePrerequisites,
  type Course,
  type Enrollment,
  type EnrollmentEligibility,
  type PrerequisiteChainResult,
} from "@/lib/api/student";

export default function CourseDetailsPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const router = useRouter();
  const { data: session } = useSession();

  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [sections, setSections] = useState<any[]>([]);
  const [lessonsMap, setLessonsMap] = useState<Record<string, any[]>>({});
  const [eligibility, setEligibility] = useState<EnrollmentEligibility | null>(null);
  const [prerequisites, setPrerequisites] = useState<PrerequisiteChainResult | null>(null);

  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    loadData();
  }, [courseId]);

  async function loadData() {
    setLoading(true);
    try {
      const [cData, enrData, secData, eligData, prereqData] = await Promise.all([
        getStudentCourse(courseId),
        getMyEnrollment(courseId),
        getStudentCourseSections(courseId).catch(() => []),
        getCourseEligibility(courseId).catch(() => null),
        getCoursePrerequisites(courseId).catch(() => null),
      ]);
      setCourse(cData);
      setEnrollment(enrData);
      setSections(secData);
      setEligibility(eligData);
      setPrerequisites(prereqData);

      // load lessons for sections
      if (secData.length > 0) {
        const lPromises = secData.map((s) => getStudentSectionLessons(s._id).catch(() => []));
        const lResults = await Promise.all(lPromises);
        const lMap: Record<string, any[]> = {};
        secData.forEach((s, i) => {
          lMap[s._id] = lResults[i];
        });
        setLessonsMap(lMap);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load course details");
    } finally {
      setLoading(false);
    }
  }

  async function handleEnroll() {
    if (!course) return;

    if (eligibility && !eligibility.allowed) {
      toast.error("You must master all prerequisite skills before enrolling.");
      return;
    }

    if (course.price > 0) {
      setEnrolling(true);
      try {
        const callbackUrl = `${window.location.origin}/learn/${course._id}`;
        const data = await initializePayment(course._id, callbackUrl);
        if (data.authorization_url) {
          window.location.href = data.authorization_url;
        } else {
          toast.error("Could not generate payment link");
          setEnrolling(false);
        }
      } catch (err: any) {
        toast.error(err.message || "Failed to initialize payment");
        setEnrolling(false);
      }
      return;
    }

    setEnrolling(true);
    try {
      await enrollInCourse(course._id);
      toast.success(`Enrolled in ${course.title}!`);
      router.push(`/learn/${course._id}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to enroll");
      setEnrolling(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Course not found</h2>
        <p className="text-slate-400 mb-6">This course may have been removed or is not available.</p>
        <Link href="/courses" className="text-brand-400 hover:text-brand-300 font-semibold text-sm">
          &larr; Back to Catalog
        </Link>
      </div>
    );
  }

  const isEnrolled = !!enrollment;
  const isLocked = !isEnrolled && eligibility !== null && !eligibility.allowed;
  const missingSkills = eligibility?.missingSkills ?? [];
  const requiredSkills = course.requiredSkills ?? [];
  const grantedSkills = course.grantedSkills ?? [];

  return (
    <div className="max-w-5xl mx-auto animate-fade-in pb-16">
      <Link
        href="/courses"
        className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-white transition-colors mb-6"
      >
        &larr; Back to courses
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-2.5 py-1 rounded-md bg-slate-800 text-[10px] font-bold tracking-wider uppercase text-slate-300 border border-slate-700">
                {typeof course.levelId === "object" && course.levelId !== null
                  ? (course.levelId as any).name
                  : "Level"}
              </span>
              {isLocked && (
                <span className="px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-bold tracking-wider uppercase flex items-center gap-1">
                  <span>🔒</span> Missing {missingSkills.length} Prerequisite Skill(s)
                </span>
              )}
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-4">{course.title}</h1>
            <p className="text-lg text-slate-400 leading-relaxed">
              {course.description || "No description provided for this course."}
            </p>
          </div>

          {/* Skill Profiles Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Required Skills */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2.5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <span>Prerequisite Skills</span>
                <span className="text-[10px] font-normal text-slate-500">
                  ({requiredSkills.length})
                </span>
              </h3>
              {requiredSkills.length === 0 ? (
                <p className="text-xs text-emerald-400/80 font-medium">None required — open to all learners!</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {requiredSkills.map((s: any) => {
                    const isMissing = missingSkills.some((m) => m._id === s._id);
                    return (
                      <span
                        key={s._id}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1 ${
                          isMissing
                            ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                            : "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                        }`}
                      >
                        {isMissing ? "⚠️ " : "✓ "}
                        {s.name}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Granted Skills */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2.5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <span>Skills You Will Master</span>
                <span className="text-[10px] font-normal text-slate-500">
                  ({grantedSkills.length})
                </span>
              </h3>
              {grantedSkills.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No specific skill certifications tagged.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {grantedSkills.map((s: any) => (
                    <span
                      key={s._id}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-500/10 text-brand-300 border border-brand-500/30 flex items-center gap-1"
                    >
                      <span>🏆</span> {s.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Locked Pathway / Prerequisite Recommendation Chain */}
          {isLocked && prerequisites && prerequisites.chain.length > 0 && (
            <div className="p-6 rounded-3xl bg-amber-500/5 border border-amber-500/20 space-y-4">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                <span>🗺️</span> Recommended Learning Pathway to Unlock This Course
              </div>
              <p className="text-xs text-slate-400">
                You cannot enroll directly yet because you haven&apos;t mastered the required skills. Here is the recommended sequence of courses to complete first:
              </p>

              <div className="space-y-3 pt-2">
                {prerequisites.chain.map((step, idx) => (
                  <div
                    key={step.course._id}
                    className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-7 h-7 rounded-xl bg-amber-500/15 text-amber-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div>
                        <h4 className="font-bold text-white text-sm">{step.course.title}</h4>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span className="text-[10px] text-slate-500">Unlocks:</span>
                          {step.unlocksSkills.map((s) => (
                            <span
                              key={s._id}
                              className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            >
                              ✓ {s.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <Link
                      href={`/courses/${step.course._id}`}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors shrink-0 text-center"
                    >
                      View Prerequisite &rarr;
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Syllabus Section */}
          <div className="pt-8 border-t border-slate-800/60">
            <h2 className="text-xl font-bold text-white mb-6">Course Syllabus</h2>
            {sections.length === 0 ? (
              <p className="text-sm text-slate-500 italic">No syllabus available.</p>
            ) : (
              <div className="space-y-4">
                {sections.map((section, idx) => {
                  const lessons = lessonsMap[section._id] || [];
                  return (
                    <div key={section._id} className="border border-slate-800/60 rounded-2xl bg-slate-900/40 overflow-hidden">
                      <div className="px-5 py-4 border-b border-slate-800/60 bg-slate-900/60">
                        <h3 className="font-bold text-white flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-brand-500/10 text-brand-400 flex items-center justify-center text-xs font-black">
                            {idx + 1}
                          </span>
                          {section.title}
                        </h3>
                      </div>
                      <div className="divide-y divide-slate-800/60">
                        {lessons.length === 0 ? (
                          <div className="px-5 py-3 text-sm text-slate-500 italic">No lessons in this section.</div>
                        ) : (
                          lessons.map((lesson) => (
                            <div key={lesson._id} className="px-5 py-3.5 flex items-start gap-4 hover:bg-slate-800/30 transition-colors">
                              <div className="mt-0.5 text-slate-500">
                                {lesson.type === "video" ? (
                                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                ) : (
                                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                  </svg>
                                )}
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold text-slate-300">{lesson.title}</h4>
                                {lesson.content && (
                                  <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                                    {lesson.content.replace(/<[^>]+>/g, "")}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar / Enrollment Panel */}
        <div className="lg:col-span-1">
          <div className="sticky top-8 bg-slate-900/80 border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl shadow-black/50">
            <div className="aspect-video w-full bg-slate-800">
              {course.thumbnail ? (
                <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-600">
                  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>

            <div className="p-6">
              {isEnrolled ? (
                <div className="space-y-4">
                  <div className="bg-brand-500/10 border border-brand-500/20 text-brand-400 px-4 py-3 rounded-xl text-center font-semibold text-sm">
                    You are enrolled in this course
                  </div>
                  <Link
                    href={`/learn/${course._id}`}
                    className="block w-full py-3 text-center bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-xl transition-colors"
                  >
                    Continue Learning
                  </Link>
                </div>
              ) : isLocked ? (
                <div className="space-y-4">
                  <div className="text-2xl font-black text-white text-center">
                    {course.price > 0 ? `₦${course.price.toLocaleString()}` : "Free"}
                  </div>
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center space-y-1">
                    <p className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center justify-center gap-1">
                      <span>🔒</span> Enrollment Locked
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Master the {missingSkills.length} prerequisite skill{missingSkills.length > 1 ? "s" : ""} above to unlock.
                    </p>
                  </div>
                  <button
                    disabled
                    className="w-full py-3.5 bg-slate-800 text-slate-500 text-sm font-bold rounded-xl cursor-not-allowed opacity-60 flex justify-center"
                  >
                    Locked by Prerequisites
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-2xl font-black text-white text-center">
                    {course.price > 0 ? `₦${course.price.toLocaleString()}` : "Free"}
                  </div>
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="w-full py-3.5 bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold rounded-xl transition-colors shadow-lg shadow-brand-500/20 disabled:opacity-70 flex justify-center"
                  >
                    {enrolling ? (
                      <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    ) : (
                      "Enroll Now"
                    )}
                  </button>
                  <p className="text-[11px] text-slate-500 text-center leading-relaxed">
                    You have mastered all required skills! Enroll to gain immediate access to all lessons and earn new skill credentials.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
