"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { getCourse, updateCourse, toggleCoursePublish, uploadCourseThumbnail, type Course } from "@/lib/api/courses";
import {
  getSections,
  createSection,
  updateSection,
  deleteSection,
  reorderSections,
  type Section,
} from "@/lib/api/sections";
import {
  getLessons,
  createLesson,
  updateLesson,
  deleteLesson,
  reorderLessons,
  type Lesson,
  type ContentType,
} from "@/lib/api/lessons";
import { getLevels, type LearnerLevel } from "@/lib/api/learner-levels";
import { PopConfirm } from "@/components/PopConfirm";

export default function CourseBuilderPage() {
  const { courseId } = useParams() as { courseId: string };
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null);
  const [levels, setLevels] = useState<LearnerLevel[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [lessonsMap, setLessonsMap] = useState<Record<string, Lesson[]>>({});
  const [loading, setLoading] = useState(true);

  // Course detail edit state
  const [editingDetails, setEditingDetails] = useState(false);
  const [detailForm, setDetailForm] = useState({
    title: "",
    description: "",
    levelId: "",
    order: "1",
  });
  const [thumbPreview, setThumbPreview] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [savingDetails, setSavingDetails] = useState(false);
  const [togglingPublish, setTogglingPublish] = useState(false);

  // New section form
  const [newSectionTitle, setNewSectionTitle] = useState("");



  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    loadData();
  }, [courseId]);

  async function loadData() {
    setLoading(true);
    try {
      const [c, secs, allLevels] = await Promise.all([
        getCourse(courseId),
        getSections(courseId),
        getLevels(),
      ]);
      setCourse(c);
      setLevels(allLevels);
      resetDetailForm(c);
      setSections(secs);
      const lMap: Record<string, Lesson[]> = {};
      await Promise.all(
        secs.map(async (sec) => {
          lMap[sec._id] = await getLessons(sec._id);
        })
      );
      setLessonsMap(lMap);
    } catch {
      toast.error("Failed to load course details");
      router.push("/admin/courses");
    } finally {
      setLoading(false);
    }
  }

  function resetDetailForm(c: Course) {
    const lvlId =
      typeof c.levelId === "object" && c.levelId !== null
        ? (c.levelId as { _id: string })._id
        : c.levelId;
    setDetailForm({
      title: c.title,
      description: c.description ?? "",
      levelId: lvlId,
      order: String(c.order),
    });
    setThumbPreview(c.thumbnail ?? "");
    setThumbnailFile(null);
    setUploadProgress(0);
  }

  async function handleSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    if (!course) return;
    setSavingDetails(true);
    setUploadProgress(0);
    try {
      if (thumbnailFile) {
        await uploadCourseThumbnail(course._id, thumbnailFile, setUploadProgress);
      }
      
      const updated = await updateCourse(course._id, {
        title: detailForm.title.trim(),
        description: detailForm.description.trim() || undefined,
        levelId: detailForm.levelId,
        order: parseInt(detailForm.order, 10) || course.order,
      });
      setCourse(updated);
      setEditingDetails(false);
      setThumbnailFile(null);
      toast.success("Course details saved");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save details");
    } finally {
      setSavingDetails(false);
      setUploadProgress(0);
    }
  }

  async function handleTogglePublish() {
    if (!course) return;
    setTogglingPublish(true);
    try {
      const updated = await toggleCoursePublish(course._id);
      setCourse(updated);
      toast.success(updated.isPublished ? "Course published" : "Course unpublished");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Cannot publish course");
    } finally {
      setTogglingPublish(false);
    }
  }

  // ─── Sections ─────────────────────────────────────────────────────────────────
  async function handleCreateSection(e: React.FormEvent) {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;
    try {
      const sec = await createSection(courseId, {
        title: newSectionTitle.trim(),
        order: sections.length + 1,
      });
      setSections((prev) => [...prev, sec]);
      setLessonsMap((prev) => ({ ...prev, [sec._id]: [] }));
      setNewSectionTitle("");
      toast.success("Section added");
    } catch {
      toast.error("Failed to add section");
    }
  }

  async function handleEditSection(sec: Section, newTitle: string) {
    if (!newTitle.trim() || newTitle === sec.title) return;
    try {
      const updated = await updateSection(sec._id, { title: newTitle.trim() });
      setSections((prev) => prev.map((s) => (s._id === sec._id ? updated : s)));
      toast.success("Section renamed");
    } catch {
      toast.error("Failed to rename section");
    }
  }

  async function handleDeleteSection(secId: string) {
    try {
      await deleteSection(secId);
      setSections((prev) => prev.filter((s) => s._id !== secId));
      setLessonsMap((prev) => {
        const copy = { ...prev };
        delete copy[secId];
        return copy;
      });
      toast.success("Section deleted");
    } catch {
      toast.error("Failed to delete section");
    }
  }

  async function handleSectionDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = sections.findIndex((s) => s._id === active.id);
    const newIndex = sections.findIndex((s) => s._id === over.id);
    const reordered = arrayMove(sections, oldIndex, newIndex);
    setSections(reordered);
    const updates = reordered.map((s, idx) => ({ id: s._id, order: idx + 1 }));
    try {
      await reorderSections(courseId, updates);
    } catch {
      toast.error("Failed to save section order");
      setSections(sections);
    }
  }

  // ─── Lessons ──────────────────────────────────────────────────────────────────
  async function handleRenameLesson(sectionId: string, lesson: Lesson, newTitle: string) {
    if (!newTitle.trim() || newTitle === lesson.title) return;
    try {
      const updated = await updateLesson(lesson._id, { title: newTitle.trim() });
      setLessonsMap((prev) => ({
        ...prev,
        [sectionId]: prev[sectionId].map((l) => (l._id === updated._id ? updated : l)),
      }));
    } catch {
      toast.error("Failed to rename lesson");
    }
  }

  async function handleDeleteLesson(sectionId: string, lessonId: string) {
    try {
      await deleteLesson(lessonId);
      setLessonsMap((prev) => ({
        ...prev,
        [sectionId]: prev[sectionId].filter((l) => l._id !== lessonId),
      }));
      toast.success("Lesson deleted");
    } catch {
      toast.error("Failed to delete lesson");
    }
  }

  async function handleLessonDragEnd(sectionId: string, event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const lsns = lessonsMap[sectionId];
    const oldIndex = lsns.findIndex((l) => l._id === active.id);
    const newIndex = lsns.findIndex((l) => l._id === over.id);
    const reordered = arrayMove(lsns, oldIndex, newIndex);
    setLessonsMap((prev) => ({ ...prev, [sectionId]: reordered }));
    const updates = reordered.map((l, idx) => ({ id: l._id, order: idx + 1 }));
    try {
      await reorderLessons(sectionId, updates);
    } catch {
      toast.error("Failed to save lesson order");
      setLessonsMap((prev) => ({ ...prev, [sectionId]: lsns }));
    }
  }

  // ─── Stats ────────────────────────────────────────────────────────────────────
  const totalLessons = Object.values(lessonsMap).reduce((acc, ls) => acc + ls.length, 0);
  const publishedLessons = Object.values(lessonsMap)
    .flat()
    .filter((l) => l.isPublished).length;

  if (loading || !course) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
      </div>
    );
  }

  const levelName =
    typeof course.levelId === "object" && course.levelId !== null
      ? (course.levelId as { name: string }).name
      : "—";

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-16">
      {/* Breadcrumb */}
      <Link
        href="/admin/courses"
        className="text-sm font-medium text-slate-400 hover:text-white inline-flex items-center gap-1.5 transition-colors"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
        Back to Courses
      </Link>

      {/* Course Details Card */}
      <div className="bg-slate-900/60 border border-slate-800/60 rounded-2xl overflow-hidden">
        {course.thumbnail && !editingDetails && (
          <div className="relative h-36 w-full overflow-hidden">
            <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/90" />
          </div>
        )}
        <div className="p-6">
          {editingDetails ? (
            <form onSubmit={handleSaveDetails} className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-bold text-white">Edit Course Details</h2>
                <button
                  type="button"
                  onClick={() => { setEditingDetails(false); resetDetailForm(course); }}
                  className="text-slate-400 hover:text-white text-sm transition-colors"
                >
                  Cancel
                </button>
              </div>

              {thumbPreview && (
                <img src={thumbPreview} alt="preview" className="w-full h-32 object-cover rounded-xl border border-slate-700/60" onError={() => setThumbPreview("")} />
              )}
              <div>
                <label className="form-label">Course Thumbnail</label>
                <div className="flex flex-col gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setThumbnailFile(file);
                        setThumbPreview(URL.createObjectURL(file));
                      }
                    }}
                    className="admin-input p-2"
                  />
                  {uploadProgress > 0 && uploadProgress < 100 && (
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mt-2">
                      <div className="h-full bg-brand-500 transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="form-label">Title <span className="text-brand-400">*</span></label>
                  <input type="text" value={detailForm.title} onChange={(e) => setDetailForm((f) => ({ ...f, title: e.target.value }))} className="admin-input" required />
                </div>
                <div>
                  <label className="form-label">Level</label>
                  <select value={detailForm.levelId} onChange={(e) => setDetailForm((f) => ({ ...f, levelId: e.target.value }))} className="admin-input">
                    {levels.filter((l) => l.isActive).map((l) => <option key={l._id} value={l._id}>{l.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Display Order</label>
                  <input type="number" min={1} value={detailForm.order} onChange={(e) => setDetailForm((f) => ({ ...f, order: e.target.value }))} className="admin-input" />
                </div>
                <div className="sm:col-span-2">
                  <label className="form-label">Description</label>
                  <textarea rows={3} value={detailForm.description} onChange={(e) => setDetailForm((f) => ({ ...f, description: e.target.value }))} className="admin-input resize-none" />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={savingDetails} className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-all disabled:opacity-50 flex items-center gap-2">
                  {savingDetails && <Spinner size="sm" />} Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="min-w-0">
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <h1 className="text-2xl font-bold text-white tracking-tight truncate">{course.title}</h1>
                  <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold border ${course.isPublished ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" : "bg-slate-700/50 text-slate-400 border-slate-700"}`}>
                    {course.isPublished ? "Published" : "Draft"}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-400 flex-wrap">
                  <span className="inline-flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" /></svg>
                    {levelName}
                  </span>
                  <span>·</span>
                  <span>{sections.length} sections</span>
                  <span>·</span>
                  <span>{publishedLessons}/{totalLessons} lessons published</span>
                </div>
                {course.description && <p className="text-slate-400 text-sm mt-2 max-w-xl">{course.description}</p>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => setEditingDetails(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-300 bg-slate-800/60 hover:bg-slate-700 border border-slate-700/50 transition-colors">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" /></svg>
                  Edit Details
                </button>
                <button onClick={handleTogglePublish} disabled={togglingPublish} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-50 ${course.isPublished ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 hover:bg-red-500/15 hover:text-red-400 hover:border-red-500/25" : "bg-brand-600 hover:bg-brand-500 text-white"}`}>
                  {togglingPublish ? <Spinner size="sm" /> : null}
                  {course.isPublished ? "Unpublish" : "Publish Course"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Curriculum Builder */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Curriculum</h2>
          <span className="text-xs text-slate-500 font-medium">Drag to reorder sections &amp; lessons</span>
        </div>

        <div className="space-y-4">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleSectionDragEnd}>
            <SortableContext items={sections.map((s) => s._id)} strategy={verticalListSortingStrategy}>
              {sections.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-800 rounded-2xl">
                  <svg className="w-10 h-10 text-slate-700 mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                  <p className="text-slate-400 font-medium text-sm">No sections yet</p>
                  <p className="text-slate-600 text-xs mt-1">Add your first section below to start building</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {sections.map((sec) => (
                    <SortableSectionItem
                      key={sec._id}
                      section={sec}
                      lessons={lessonsMap[sec._id] || []}
                      onRename={(newTitle) => handleEditSection(sec, newTitle)}
                      onDelete={() => handleDeleteSection(sec._id)}
                      onOpenCreateLesson={() => router.push(`/admin/courses/${courseId}/sections/${sec._id}/lessons/new`)}
                      onRenameLesson={(lesson, newTitle) => handleRenameLesson(sec._id, lesson, newTitle)}
                      onDeleteLesson={(lessonId) => handleDeleteLesson(sec._id, lessonId)}
                      onLessonDragEnd={(e) => handleLessonDragEnd(sec._id, e)}
                    />
                  ))}
                </div>
              )}
            </SortableContext>
          </DndContext>

          {/* Add Section Form */}
          <div className="pt-4 border-t border-slate-800/60">
            <form onSubmit={handleCreateSection} className="flex gap-3">
              <input
                type="text"
                value={newSectionTitle}
                onChange={(e) => setNewSectionTitle(e.target.value)}
                placeholder="New section title (e.g. Introduction, Chapter 1...)"
                className="admin-input flex-1"
              />
              <button
                type="submit"
                disabled={!newSectionTitle.trim()}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                + Add Section
              </button>
            </form>
          </div>
        </div>
      </div>


    </div>
  );
}

// ─── SortableSectionItem ──────────────────────────────────────────────────────

function SortableSectionItem({
  section,
  lessons,
  onRename,
  onDelete,
  onOpenCreateLesson,
  onRenameLesson,
  onDeleteLesson,
  onLessonDragEnd,
}: {
  section: Section;
  lessons: Lesson[];
  onRename: (title: string) => void;
  onDelete: () => void;
  onOpenCreateLesson: () => void;
  onRenameLesson: (lesson: Lesson, newTitle: string) => void;
  onDeleteLesson: (id: string) => void;
  onLessonDragEnd: (e: DragEndEvent) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section._id,
  });
  const style = { transform: CSS.Transform.toString(transform), transition };

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(section.title);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-slate-900/60 border rounded-2xl overflow-hidden transition-shadow ${
        isDragging ? "border-brand-500 shadow-2xl shadow-brand-500/20 z-10 relative opacity-90" : "border-slate-800/60"
      }`}
    >
      <div className="flex items-center gap-3 px-4 py-3 bg-slate-800/30 border-b border-slate-800/60 group">
        <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing hover:text-white text-slate-500 p-1 shrink-0">
          <DragHandleIcon />
        </div>

        {isEditing ? (
          <form
            className="flex-1 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              onRename(editTitle);
              setIsEditing(false);
            }}
          >
            <input
              autoFocus
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={() => { onRename(editTitle); setIsEditing(false); }}
              className="admin-input flex-1 !py-1 !text-sm"
            />
            <button type="submit" className="text-brand-400 text-sm font-semibold px-2">Save</button>
          </form>
        ) : (
          <h3
            className="flex-1 font-bold text-white text-sm tracking-tight cursor-text"
            onDoubleClick={() => setIsEditing(true)}
          >
            {section.title}
          </h3>
        )}

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <span className="text-xs text-slate-500 mr-1">{lessons.length} lessons</span>
          <button
            onClick={() => { setEditTitle(section.title); setIsEditing(true); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            title="Rename section"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
          </button>
          <PopConfirm title="Delete Section?" description="All lessons in this section will be permanently removed." onConfirm={onDelete}>
            <button className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors" title="Delete section">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          </PopConfirm>
        </div>
      </div>

      <div className="p-3 space-y-2">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onLessonDragEnd}>
          <SortableContext items={lessons.map((l) => l._id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-1.5">
              {lessons.map((lesson) => (
                <SortableLessonItem
                  key={lesson._id}
                  lesson={lesson}
                  onRename={(newTitle) => onRenameLesson(lesson, newTitle)}
                  onDelete={() => onDeleteLesson(lesson._id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        <button
          onClick={onOpenCreateLesson}
          className="w-full py-2 mt-1 border border-dashed border-slate-800 hover:border-brand-500/50 hover:bg-brand-500/5 rounded-xl flex items-center justify-center gap-2 text-xs font-medium text-slate-500 hover:text-brand-400 transition-all duration-200"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Add Lesson
        </button>
      </div>
    </div>
  );
}

// ─── SortableLessonItem ───────────────────────────────────────────────────────

function SortableLessonItem({
  lesson,
  onRename,
  onDelete,
}: {
  lesson: Lesson;
  onRename: (title: string) => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: lesson._id,
  });
  const style = { transform: CSS.Transform.toString(transform), transition };

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(lesson.title);

  const typeIcon: Record<ContentType, string> = {
    video: "📹",
    text: "📄",
    file: "📎",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border group transition-all ${
        isDragging
          ? "border-brand-500 shadow-lg z-10 relative bg-slate-800"
          : "border-slate-800/60 bg-slate-950/60 hover:border-slate-700/60 hover:bg-slate-900/60"
      }`}
    >
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 shrink-0">
        <DragHandleIcon />
      </div>

      <span className="text-base shrink-0">{typeIcon[lesson.contentType]}</span>

      <div className="flex-1 min-w-0">
        {isEditing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onRename(editTitle);
              setIsEditing(false);
            }}
          >
            <input
              autoFocus
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={() => { onRename(editTitle); setIsEditing(false); }}
              className="admin-input !py-0.5 !text-sm w-full"
            />
          </form>
        ) : (
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href={`/admin/lessons/${lesson._id}`}
              className="text-sm font-semibold text-white hover:text-brand-400 transition-colors truncate"
            >
              {lesson.title}
            </Link>
            <div className="flex items-center gap-1.5 shrink-0">
              {lesson.isPublished ? (
                <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-500">Live</span>
              ) : (
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-600">Draft</span>
              )}
              {lesson.isFree && (
                <span className="text-[9px] font-bold uppercase tracking-wider text-amber-500 bg-amber-500/10 px-1 py-0.5 rounded">Free</span>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <button
          onClick={() => { setEditTitle(lesson.title); setIsEditing(true); }}
          className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-700 transition-colors"
          title="Rename lesson"
        >
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
        </button>
        <Link
          href={`/admin/lessons/${lesson._id}`}
          className="p-1.5 rounded-lg text-slate-500 hover:text-brand-400 hover:bg-brand-500/10 transition-colors"
          title="Edit content"
        >
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" /></svg>
        </Link>
        <PopConfirm title="Delete Lesson?" onConfirm={onDelete}>
          <button className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors" title="Delete lesson">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </PopConfirm>
      </div>
    </div>
  );
}

function DragHandleIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="9" cy="5" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="9" cy="19" r="1" />
      <circle cx="15" cy="5" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="19" r="1" />
    </svg>
  );
}

function Spinner({ size = "md" }: { size?: "sm" | "md" }) {
  const s = size === "sm" ? "w-4 h-4 border-2" : "w-8 h-8 border-2";
  return <div className={`${s} rounded-full border-slate-600 border-t-brand-500 animate-spin`} />;
}

function CloseIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;
}
