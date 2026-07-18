"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  toggleCoursePublish,
  type Course,
} from "@/lib/api/courses";
import { getLevels, type LearnerLevel } from "@/lib/api/learner-levels";
import { PopConfirm } from "@/components/PopConfirm";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getLevelName(course: Course): string {
  if (typeof course.levelId === "object" && course.levelId !== null) {
    return (course.levelId as { name: string }).name;
  }
  return "—";
}

type FormState = {
  levelId: string;
  title: string;
  description: string;
  thumbnail: string;
  order: string;
  price: string;
};

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [levels, setLevels] = useState<LearnerLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [levelFilter, setLevelFilter] = useState<string>("");
  const [slideOver, setSlideOver] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [thumbPreview, setThumbPreview] = useState<string>("");

  const [form, setForm] = useState<FormState>({
    levelId: "",
    title: "",
    description: "",
    thumbnail: "",
    order: "1",
    price: "0",
  });

  useEffect(() => {
    Promise.all([fetchCourses(), fetchLevels()]);
  }, []);

  async function fetchCourses(lvl?: string) {
    setLoading(true);
    try {
      const data = await getCourses(lvl || levelFilter || undefined);
      setCourses(data);
    } catch {
      toast.error("Failed to load courses");
    } finally {
      setLoading(false);
    }
  }

  async function fetchLevels() {
    try {
      const data = await getLevels();
      setLevels(data);
    } catch {
      toast.error("Failed to load levels");
    }
  }

  async function handleLevelFilter(val: string) {
    setLevelFilter(val);
    await fetchCourses(val || undefined);
  }

  function openCreate() {
    setEditingCourse(null);
    setForm({
      levelId: levels[0]?._id ?? "",
      title: "",
      description: "",
      thumbnail: "",
      order: String(courses.length + 1),
      price: "0",
    });
    setThumbPreview("");
    setSlideOver(true);
  }

  function openEdit(course: Course) {
    setEditingCourse(course);
    const lvlId =
      typeof course.levelId === "object" && course.levelId !== null
        ? (course.levelId as { _id: string })._id
        : course.levelId;
    setForm({
      levelId: lvlId,
      title: course.title,
      description: course.description ?? "",
      thumbnail: course.thumbnail ?? "",
      order: String(course.order),
      price: String(course.price ?? 0),
    });
    setThumbPreview(course.thumbnail ?? "");
    setSlideOver(true);
  }

  function closeSlideOver() {
    setSlideOver(false);
    setEditingCourse(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        levelId: form.levelId,
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        thumbnail: form.thumbnail.trim() || undefined,
        order: parseInt(form.order, 10) || 1,
        price: parseFloat(form.price) || 0,
      };

      if (editingCourse) {
        const updated = await updateCourse(editingCourse._id, payload);
        setCourses((prev) =>
          prev.map((c) => (c._id === updated._id ? updated : c)).sort((a, b) => a.order - b.order)
        );
        toast.success("Course updated");
      } else {
        const created = await createCourse(payload);
        setCourses((prev) => [...prev, created].sort((a, b) => a.order - b.order));
        toast.success("Course created");
      }
      closeSlideOver();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save course");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteCourse(id);
      setCourses((prev) => prev.filter((c) => c._id !== id));
      toast.success("Course deleted");
    } catch {
      toast.error("Failed to delete course");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleTogglePublish(course: Course) {
    setTogglingId(course._id);
    try {
      const updated = await toggleCoursePublish(course._id);
      setCourses((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
      toast.success(updated.isPublished ? "Course published" : "Course unpublished");
    } catch {
      toast.error("Failed to toggle publish status");
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Courses</h1>
          <p className="text-slate-400 text-sm mt-1">Manage all courses across learner levels</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={levelFilter}
            onChange={(e) => handleLevelFilter(e.target.value)}
            className="admin-input w-44"
          >
            <option value="">All levels</option>
            {levels.map((l) => (
              <option key={l._id} value={l._id}>{l.name}</option>
            ))}
          </select>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold whitespace-nowrap transition-all duration-200 shadow-[0_4px_16px_rgba(37,99,235,0.35)] hover:scale-[1.02] active:scale-[0.98]"
          >
            <PlusIcon />
            New Course
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-800/60 overflow-hidden bg-slate-900/40 backdrop-blur-sm">
        {loading ? (
          <div className="flex items-center justify-center py-24"><Spinner /></div>
        ) : courses.length === 0 ? (
          <EmptyState onAdd={openCreate} />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800/60 bg-slate-900/60">
                <th className="px-4 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider w-16">Thumb</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Title</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider hidden md:table-cell">Level</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Price</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-4 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {courses.map((course) => (
                <tr key={course._id} className="group hover:bg-slate-800/30 transition-colors duration-150">
                  {/* Thumbnail */}
                  <td className="px-4 py-3">
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-14 h-10 object-cover rounded-lg border border-slate-700/60"
                      />
                    ) : (
                      <div className="w-14 h-10 rounded-lg bg-slate-800/60 border border-slate-700/40 flex items-center justify-center">
                        <ImageIcon className="w-4 h-4 text-slate-600" />
                      </div>
                    )}
                  </td>
                  {/* Title */}
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">{course.title}</p>
                    {course.description && (
                      <p className="text-slate-500 text-xs mt-0.5 line-clamp-1 max-w-xs">{course.description}</p>
                    )}
                  </td>
                  {/* Level badge */}
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">
                      {getLevelName(course)}
                    </span>
                  </td>
                  {/* Price */}
                  <td className="px-4 py-3 text-slate-300 font-medium">
                    {course.price > 0 ? `₦${course.price.toLocaleString()}` : "Free"}
                  </td>
                  {/* Published toggle */}
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleTogglePublish(course)}
                      disabled={togglingId === course._id}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 ${
                        course.isPublished
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 hover:bg-red-500/15 hover:text-red-400 hover:border-red-500/25"
                          : "bg-slate-700/50 text-slate-400 border border-slate-700 hover:bg-emerald-500/15 hover:text-emerald-400 hover:border-emerald-500/25"
                      } disabled:opacity-40`}
                    >
                      {togglingId === course._id ? (
                        <Spinner size="sm" />
                      ) : (
                        <span className={`w-1.5 h-1.5 rounded-full ${course.isPublished ? "bg-emerald-400" : "bg-slate-500"}`} />
                      )}
                      {course.isPublished ? "Published" : "Draft"}
                    </button>
                  </td>
                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {/* Edit course details */}
                      <button
                        onClick={() => openEdit(course)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition-all duration-150"
                        title="Edit course details"
                      >
                        <EditIcon />
                      </button>
                      {/* Build course content */}
                      <Link
                        href={`/admin/courses/${course._id}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all duration-150"
                        title="Build course content"
                      >
                        <BuildIcon />
                      </Link>
                      <PopConfirm
                        title="Delete Course?"
                        description="All sections, lessons and assessments will be removed. This cannot be undone."
                        onConfirm={() => handleDelete(course._id)}
                      >
                        <button
                          disabled={deletingId === course._id}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150 disabled:opacity-40"
                          title="Delete"
                        >
                          {deletingId === course._id ? <Spinner size="sm" /> : <TrashIcon />}
                        </button>
                      </PopConfirm>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Slide-over — Create / Edit */}
      {slideOver && (
        <>
          <div
            className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm"
            onClick={closeSlideOver}
          />
          <div className="fixed right-0 top-0 h-full z-50 w-full max-w-md bg-slate-900 border-l border-slate-800/60 shadow-2xl flex flex-col animate-slide-in-right">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800/60">
              <div>
                <h2 className="text-lg font-bold text-white">
                  {editingCourse ? "Edit Course" : "New Course"}
                </h2>
                {editingCourse && (
                  <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[260px]">{editingCourse.title}</p>
                )}
              </div>
              <button
                onClick={closeSlideOver}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              {/* Thumbnail Preview */}
              {thumbPreview && (
                <div className="relative w-full h-40 rounded-xl overflow-hidden border border-slate-700/60">
                  <img
                    src={thumbPreview}
                    alt="Thumbnail preview"
                    className="w-full h-full object-cover"
                    onError={() => setThumbPreview("")}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <span className="absolute bottom-2 left-3 text-[10px] font-bold uppercase tracking-wider text-white/70">Preview</span>
                </div>
              )}

              <Field label="Thumbnail URL">
                <input
                  type="url"
                  value={form.thumbnail}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, thumbnail: e.target.value }));
                    setThumbPreview(e.target.value);
                  }}
                  placeholder="https://..."
                  className="admin-input"
                />
              </Field>

              <Field label="Level" required>
                <select
                  value={form.levelId}
                  onChange={(e) => setForm((f) => ({ ...f, levelId: e.target.value }))}
                  className="admin-input"
                  required
                >
                  {levels.filter((l) => l.isActive).map((l) => (
                    <option key={l._id} value={l._id}>{l.name}</option>
                  ))}
                </select>
              </Field>

              <Field label="Title" required>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Introduction to Machine Learning"
                  className="admin-input"
                  required
                />
              </Field>

              <Field label="Description">
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Briefly describe what this course covers..."
                  className="admin-input resize-none"
                />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Display Order">
                  <input
                    type="number"
                    min={1}
                    value={form.order}
                    onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
                    className="admin-input w-full"
                  />
                </Field>
                <Field label="Price (NGN)">
                  <input
                    type="number"
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    className="admin-input w-full"
                    placeholder="0 for free"
                  />
                </Field>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeSlideOver}
                  className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-400 text-sm font-medium hover:bg-slate-800/50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving && <Spinner size="sm" />}
                  {editingCourse ? "Save Changes" : "Create Course"}
                </button>
              </div>

              {/* Course content link (only in edit mode) */}
              {editingCourse && (
                <div className="pt-2 border-t border-slate-800/60">
                  <Link
                    href={`/admin/courses/${editingCourse._id}`}
                    onClick={closeSlideOver}
                    className="flex items-center justify-between w-full p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800/70 hover:border-slate-600 transition-all duration-200 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
                        <BuildIcon />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">Build Course Content</p>
                        <p className="text-xs text-slate-400">Add sections and lessons</p>
                      </div>
                    </div>
                    <svg className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                  </Link>
                </div>
              )}
            </form>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
        {label} {required && <span className="text-brand-400">*</span>}
      </label>
      {children}
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
      </div>
      <p className="text-slate-400 font-medium">No courses yet</p>
      <button onClick={onAdd} className="text-sm text-brand-400 hover:text-brand-300 font-medium transition-colors">
        + Create your first course
      </button>
    </div>
  );
}

function Spinner({ size = "md" }: { size?: "sm" | "md" }) {
  const s = size === "sm" ? "w-4 h-4 border-2" : "w-8 h-8 border-2";
  return <div className={`${s} rounded-full border-slate-600 border-t-brand-500 animate-spin`} />;
}

function PlusIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>;
}
function EditIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" /></svg>;
}
function BuildIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" /></svg>;
}
function TrashIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>;
}
function CloseIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;
}
function ImageIcon({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M21 15l-5-5L5 21" /></svg>;
}
