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
import { getSkills, type Skill } from "@/lib/api/skills";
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
  requiredSkills: string[];
  grantedSkills: string[];
};

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [levels, setLevels] = useState<LearnerLevel[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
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
    requiredSkills: [],
    grantedSkills: [],
  });

  useEffect(() => {
    Promise.all([fetchCourses(), fetchLevels(), fetchSkills()]);
  }, []);

  async function fetchSkills() {
    try {
      const data = await getSkills();
      setSkills(data);
    } catch {
      // non-fatal
    }
  }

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
      requiredSkills: [],
      grantedSkills: [],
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

    const reqSkillIds = (course.requiredSkills ?? []).map((s) =>
      typeof s === "object" && s !== null ? (s as any)._id : s
    );
    const grtSkillIds = (course.grantedSkills ?? []).map((s) =>
      typeof s === "object" && s !== null ? (s as any)._id : s
    );

    setForm({
      levelId: lvlId,
      title: course.title,
      description: course.description ?? "",
      thumbnail: course.thumbnail ?? "",
      order: String(course.order),
      price: String(course.price ?? 0),
      requiredSkills: reqSkillIds,
      grantedSkills: grtSkillIds,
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
        requiredSkills: form.requiredSkills,
        grantedSkills: form.grantedSkills,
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
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold font-satoshi text-white tracking-tight">Courses</h1>
          <p className="text-[#a1a1aa] text-sm mt-1 font-inter">Manage all courses across learner levels</p>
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
          <button onClick={openCreate} className="adm-btn-primary">
            <PlusIcon />
            New Course
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="adm-card">
        {loading ? (
          <div className="flex items-center justify-center py-24"><Spinner /></div>
        ) : courses.length === 0 ? (
          <EmptyState onAdd={openCreate} />
        ) : (
          <table className="adm-table">
            <thead>
              <tr>
                <th className="w-16">Thumb</th>
                <th>Title</th>
                <th className="hidden md:table-cell">Level</th>
                <th>Price</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course._id}>
                  {/* Thumbnail */}
                  <td>
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-14 h-10 object-cover rounded-lg border border-white/10"
                      />
                    ) : (
                      <div className="w-14 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                        <ImageIcon className="w-4 h-4 text-[#a1a1aa]" />
                      </div>
                    )}
                  </td>
                  {/* Title & Skills */}
                  <td>
                    <p className="font-semibold text-white">{course.title}</p>
                    {course.description && (
                      <p className="text-slate-500 text-xs mt-0.5 line-clamp-1 max-w-xs">{course.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      {(course.requiredSkills?.length ?? 0) > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20">
                          Req: {course.requiredSkills?.length} skill(s)
                        </span>
                      )}
                      {(course.grantedSkills?.length ?? 0) > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                          Grants: {course.grantedSkills?.length} skill(s)
                        </span>
                      )}
                    </div>
                  </td>
                  {/* Level badge */}
                  <td className="hidden md:table-cell">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#155EEF]/10 text-[#155EEF] border border-[#155EEF]/20">
                      {getLevelName(course)}
                    </span>
                  </td>
                  {/* Price */}
                  <td className="text-[#a1a1aa] font-medium">
                    {course.price > 0 ? `₦${course.price.toLocaleString()}` : "Free"}
                  </td>
                  {/* Published toggle */}
                  <td>
                    <button
                      onClick={() => handleTogglePublish(course)}
                      disabled={togglingId === course._id}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 ${
                        course.isPublished
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
                          : "bg-slate-700/30 text-slate-400 border border-slate-700/50 hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/20"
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
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      {/* Edit course details */}
                      <button
                        onClick={() => openEdit(course)}
                        className="p-1.5 rounded-lg text-[#a1a1aa] hover:text-white hover:bg-white/10 transition-all duration-150"
                        title="Edit course details"
                      >
                        <EditIcon />
                      </button>
                      {/* Build course content */}
                      <Link
                        href={`/admin/courses/${course._id}`}
                        className="p-1.5 rounded-lg text-[#a1a1aa] hover:text-[#155EEF] hover:bg-[#155EEF]/10 transition-all duration-150"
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
                          className="p-1.5 rounded-lg text-[#a1a1aa] hover:text-red-400 hover:bg-red-500/10 transition-all duration-150 disabled:opacity-40"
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
            className="fixed inset-0 z-40 bg-[#101828]/80 backdrop-blur-sm"
            onClick={closeSlideOver}
          />
          <div className="fixed right-0 top-0 h-full z-50 w-full max-w-md bg-[#101828] border-l border-white/10 shadow-2xl flex flex-col animate-slide-in-right">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
              <div>
                <h2 className="text-lg font-bold text-white font-satoshi">
                  {editingCourse ? "Edit Course" : "New Course"}
                </h2>
                {editingCourse && (
                  <p className="text-xs text-[#a1a1aa] mt-0.5 truncate max-w-[260px] font-inter">{editingCourse.title}</p>
                )}
              </div>
              <button
                onClick={closeSlideOver}
                className="p-1.5 rounded-lg text-[#a1a1aa] hover:text-white hover:bg-white/5 transition-colors"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              {/* Thumbnail Preview */}
              {thumbPreview && (
                <div className="relative w-full h-40 rounded-xl overflow-hidden border border-white/10">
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

              {/* Skills Pickers */}
              <Field label="Prerequisite Skills (Required to Enroll)">
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 bg-slate-800/40 rounded-xl border border-slate-700/50">
                    {skills.length === 0 ? (
                      <span className="text-xs text-slate-500 italic p-1">No skills created yet. Go to Skills to add some.</span>
                    ) : (
                      skills.map((s) => {
                        const isSelected = form.requiredSkills.includes(s._id);
                        return (
                          <button
                            type="button"
                            key={s._id}
                            onClick={() =>
                              setForm((f) => ({
                                ...f,
                                requiredSkills: isSelected
                                  ? f.requiredSkills.filter((id) => id !== s._id)
                                  : [...f.requiredSkills, s._id],
                              }))
                            }
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                              isSelected
                                ? "bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm"
                                : "bg-slate-800 text-slate-400 border-slate-700 hover:text-white"
                            }`}
                          >
                            {isSelected ? "✓ " : "+ "}
                            {s.name}
                          </button>
                        );
                      })
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">Learners must master all selected skills before they can enroll.</p>
                </div>
              </Field>

              <Field label="Granted Skills (Awarded on Completion)">
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 bg-slate-800/40 rounded-xl border border-slate-700/50">
                    {skills.length === 0 ? (
                      <span className="text-xs text-slate-500 italic p-1">No skills created yet.</span>
                    ) : (
                      skills.map((s) => {
                        const isSelected = form.grantedSkills.includes(s._id);
                        return (
                          <button
                            type="button"
                            key={s._id}
                            onClick={() =>
                              setForm((f) => ({
                                ...f,
                                grantedSkills: isSelected
                                  ? f.grantedSkills.filter((id) => id !== s._id)
                                  : [...f.grantedSkills, s._id],
                              }))
                            }
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                              isSelected
                                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm"
                                : "bg-slate-800 text-slate-400 border-slate-700 hover:text-white"
                            }`}
                          >
                            {isSelected ? "✓ " : "+ "}
                            {s.name}
                          </button>
                        );
                      })
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">Auto-granted to learner's skill mastery records upon completing 100% of this course.</p>
                </div>
              </Field>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeSlideOver}
                  className="flex-1 py-2.5 rounded-xl border border-white/10 text-[#a1a1aa] text-sm font-medium hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-[#155EEF] hover:bg-[#1a6aff] text-white text-sm font-semibold transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving && <Spinner size="sm" />}
                  {editingCourse ? "Save Changes" : "Create Course"}
                </button>
              </div>

              {/* Course content link (only in edit mode) */}
              {editingCourse && (
                <div className="pt-2 border-t border-white/10">
                  <Link
                    href={`/admin/courses/${editingCourse._id}`}
                    onClick={closeSlideOver}
                    className="flex items-center justify-between w-full p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-200 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#155EEF]/10 border border-[#155EEF]/20 flex items-center justify-center text-[#155EEF]">
                        <BuildIcon />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">Build Course Content</p>
                        <p className="text-xs text-[#a1a1aa]">Add sections and lessons</p>
                      </div>
                    </div>
                    <svg className="w-4 h-4 text-[#a1a1aa] group-hover:text-white transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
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
      <label className="block text-xs font-semibold text-[#a1a1aa] uppercase tracking-wider mb-2">
        {label} {required && <span className="text-[#155EEF]">*</span>}
      </label>
      {children}
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="w-8 h-8 text-[#a1a1aa]" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
      </div>
      <p className="text-[#a1a1aa] font-medium">No courses yet</p>
      <button onClick={onAdd} className="text-sm text-[#155EEF] hover:text-[#1a6aff] font-medium transition-colors">
        + Create your first course
      </button>
    </div>
  );
}

function Spinner({ size = "md" }: { size?: "sm" | "md" }) {
  const s = size === "sm" ? "w-4 h-4 border-2" : "w-8 h-8 border-2";
  return <div className={`${s} rounded-full border-white/20 border-t-[#155EEF] animate-spin`} />;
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
