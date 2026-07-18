"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getStudentCourses, getMyEnrollments, getStudentLevels, type Course, type Enrollment } from "@/lib/api/student";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [levels, setLevels] = useState<any[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedLevel]);

  async function loadData() {
    setLoading(true);
    try {
      const [coursesData, enrollmentsData, levelsData] = await Promise.all([
        getStudentCourses(selectedLevel === "all" ? undefined : selectedLevel),
        getMyEnrollments(),
        getStudentLevels()
      ]);
      setCourses(coursesData);
      setEnrollments(enrollmentsData);
      setLevels(levelsData.filter(l => l.isActive));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const enrolledCourseIds = new Set(
    enrollments.map(e => typeof e.courseId === 'string' ? e.courseId : e.courseId._id)
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Course Catalog</h1>
          <p className="text-slate-400 mt-1">Discover new skills and elevate your knowledge.</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-slate-400">Filter by Level:</label>
          <select 
            className="admin-input !py-1.5 min-w-[150px]"
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
          >
            <option value="all">All Levels</option>
            {levels.map(l => (
              <option key={l._id} value={l._id}>{l.name}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
        </div>
      ) : courses.length === 0 ? (
        <div className="p-12 border border-slate-800/60 bg-slate-900/60 rounded-3xl flex flex-col items-center justify-center text-center">
          <h3 className="text-slate-300 font-bold mb-2 text-lg">No courses found</h3>
          <p className="text-slate-500 max-w-md">We couldn't find any published courses matching your criteria. Check back later!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(course => {
            const isEnrolled = enrolledCourseIds.has(course._id);
            const levelName = typeof course.levelId === 'object' && course.levelId !== null ? course.levelId.name : "Level";
            
            return (
              <div key={course._id} className="bg-slate-900/80 border border-slate-800/80 rounded-2xl overflow-hidden hover:border-slate-700 hover:shadow-xl hover:shadow-brand-500/5 transition-all flex flex-col group">
                <div className="relative aspect-video bg-slate-800 w-full overflow-hidden">
                  {course.thumbnail ? (
                    <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-600">
                      <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L2 7l10 5 10-5-10-5z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2 17l10 5 10-5" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2 12l10 5 10-5" />
                      </svg>
                    </div>
                  )}
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-900/80 backdrop-blur-md text-[10px] font-bold tracking-wider uppercase text-white border border-white/10">
                    {levelName}
                  </div>
                  {isEnrolled && (
                    <div className="absolute top-3 right-3 px-2 py-1 rounded-md bg-brand-500 text-[10px] font-bold tracking-wider uppercase text-white shadow-lg shadow-brand-500/20">
                      Enrolled
                    </div>
                  )}
                </div>
                
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-bold text-white text-lg leading-snug line-clamp-2 mb-2 group-hover:text-brand-400 transition-colors">
                    <Link href={`/courses/${course._id}`} className="focus:outline-none before:absolute before:inset-0">
                      {course.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-slate-400 line-clamp-2 mb-6 flex-1">
                    {course.description || "Learn new skills with this comprehensive course."}
                  </p>
                  
                  <div className="mt-auto relative z-10">
                    {isEnrolled ? (
                      <Link href={`/learn/${course._id}`} className="block w-full py-2.5 text-center bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-xl transition-colors">
                        Continue Learning
                      </Link>
                    ) : (
                      <Link href={`/courses/${course._id}`} className="block w-full py-2.5 text-center bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold rounded-xl transition-colors">
                        View Course Details
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  );
}
