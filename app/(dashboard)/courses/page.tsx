"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  getStudentCoursesWithLockStatus,
  getMyEnrollments,
  getStudentLevels,
  type CourseWithLockStatus,
  type Enrollment,
} from "@/lib/api/student";
import PrerequisiteChainModal from "@/components/PrerequisiteChainModal";

export default function CoursesPage() {
  const [items, setItems] = useState<CourseWithLockStatus[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [levels, setLevels] = useState<any[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Prerequisite modal state
  const [selectedLockedCourse, setSelectedLockedCourse] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [coursesWithStatus, enrollmentsData, levelsData] = await Promise.all([
        getStudentCoursesWithLockStatus(),
        getMyEnrollments(),
        getStudentLevels(),
      ]);
      setItems(coursesWithStatus);
      setEnrollments(enrollmentsData);
      setLevels(levelsData.filter((l) => l.isActive));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const enrolledCourseIds = useMemo(() => {
    return new Set(
      enrollments.map((e) => (typeof e.courseId === "string" ? e.courseId : e.courseId._id))
    );
  }, [enrollments]);

  const filteredItems = useMemo(() => {
    return items.filter(({ course }) => {
      const courseLvlId =
        typeof course.levelId === "object" && course.levelId !== null
          ? (course.levelId as any)._id
          : course.levelId;
      const matchLevel = selectedLevel === "all" || courseLvlId === selectedLevel;
      const matchSearch =
        searchQuery === "" ||
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (course.description && course.description.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchLevel && matchSearch;
    });
  }, [items, selectedLevel, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Course Catalog</h1>
          <p className="text-slate-400 mt-1 text-sm">
            All courses across all levels. Skill mastery unlocks enrollment.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="admin-input !py-1.5 min-w-[200px] text-sm"
          />
          <div className="flex items-center gap-2">
            <select
              className="admin-input !py-1.5 min-w-[140px]"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
            >
              <option value="all">All Levels</option>
              {levels.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-12 border border-slate-800/60 bg-slate-900/60 rounded-3xl flex flex-col items-center justify-center text-center">
          <h3 className="text-slate-300 font-bold mb-2 text-lg">No courses found</h3>
          <p className="text-slate-500 max-w-md text-sm">
            We couldn&apos;t find any courses matching your search criteria.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map(({ course, locked, missingSkills }) => {
            const isEnrolled = enrolledCourseIds.has(course._id);
            const levelName =
              typeof course.levelId === "object" && course.levelId !== null
                ? (course.levelId as any).name
                : "Level";

            return (
              <div
                key={course._id}
                className={`bg-slate-900/80 border rounded-2xl overflow-hidden hover:shadow-xl transition-all flex flex-col group ${
                  locked
                    ? "border-slate-800/60 opacity-95 hover:border-amber-500/30"
                    : "border-slate-800/80 hover:border-slate-700 hover:shadow-brand-500/5"
                }`}
              >
                {/* Thumbnail & Badges */}
                <div className="relative aspect-video bg-slate-800 w-full overflow-hidden">
                  {course.thumbnail ? (
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-600">
                      <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L2 7l10 5 10-5-10-5z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2 17l10 5 10-5" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2 12l10 5 10-5" />
                      </svg>
                    </div>
                  )}

                  {/* Level Badge */}
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-900/80 backdrop-blur-md text-[10px] font-bold tracking-wider uppercase text-white border border-white/10">
                    {levelName}
                  </div>

                  {/* Status Badges */}
                  {isEnrolled ? (
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-brand-500 text-[10px] font-bold tracking-wider uppercase text-white shadow-lg shadow-brand-500/20">
                      Enrolled
                    </div>
                  ) : locked ? (
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-amber-500/90 backdrop-blur-md text-[10px] font-bold tracking-wider uppercase text-slate-950 shadow-lg shadow-amber-500/20 flex items-center gap-1">
                      <span>🔒</span> Locked
                    </div>
                  ) : null}
                </div>

                {/* Content */}
                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="font-bold text-white text-lg leading-snug line-clamp-2 mb-2 group-hover:text-brand-400 transition-colors">
                      <Link href={`/courses/${course._id}`}>
                        {course.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-slate-400 line-clamp-2 mb-4">
                      {course.description || "Learn new skills with this comprehensive course."}
                    </p>

                    {/* Missing Skills Warning */}
                    {locked && missingSkills.length > 0 && (
                      <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                        <p className="text-[11px] font-bold text-amber-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                          <span>⚠️</span> Missing Prerequisites ({missingSkills.length}):
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {missingSkills.map((s) => (
                            <span
                              key={s._id}
                              className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-200 border border-amber-500/30"
                            >
                              {s.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* CTAs */}
                  <div className="mt-auto pt-2 space-y-2">
                    {isEnrolled ? (
                      <Link
                        href={`/learn/${course._id}`}
                        className="block w-full py-2.5 text-center bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-xl transition-colors"
                      >
                        Continue Learning
                      </Link>
                    ) : locked ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedLockedCourse({ id: course._id, title: course.title })}
                          className="flex-1 py-2.5 text-center bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
                        >
                          <span>🗺️</span> Unlock Pathway
                        </button>
                        <Link
                          href={`/courses/${course._id}`}
                          className="px-4 py-2.5 text-center bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl transition-colors"
                        >
                          Details
                        </Link>
                      </div>
                    ) : (
                      <Link
                        href={`/courses/${course._id}`}
                        className="block w-full py-2.5 text-center bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold rounded-xl transition-colors shadow-md shadow-brand-500/20"
                      >
                        View Course Details
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive Prerequisite Pathway Modal */}
      {selectedLockedCourse && (
        <PrerequisiteChainModal
          courseId={selectedLockedCourse.id}
          courseTitle={selectedLockedCourse.title}
          isOpen={true}
          onClose={() => setSelectedLockedCourse(null)}
        />
      )}
    </div>
  );
}
