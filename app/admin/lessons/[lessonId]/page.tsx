"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import dynamic from "next/dynamic";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
  loading: () => <div className="h-[420px] bg-slate-900 rounded border border-slate-800 animate-pulse" />
});
import {
  getLesson,
  updateLesson,
  uploadLessonFile,
  type Lesson,
} from "@/lib/api/lessons";
import {
  getAssessment,
  createAssessment,
  type Assessment,
} from "@/lib/api/assessments";
import QuizQuestionEditor from "@/components/QuizQuestionEditor";

export default function LessonEditorPage() {
  const { lessonId } = useParams() as { lessonId: string };
  const router = useRouter();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishingLesson, setPublishingLesson] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // Form states — synced from lesson on load
  const [title, setTitle] = useState("");
  const [isFree, setIsFree] = useState(false);
  const [estimatedDuration, setEstimatedDuration] = useState("");
  const [textContent, setTextContent] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadData();
  }, [lessonId]);

  async function loadData() {
    setLoading(true);
    try {
      const lsn = await getLesson(lessonId);
      syncFormFromLesson(lsn);
      setLesson(lsn);

      const asmt = await getAssessment(lessonId);
      if (asmt) setAssessment(asmt);
    } catch {
      toast.error("Failed to load lesson");
      router.back();
    } finally {
      setLoading(false);
    }
  }

  function syncFormFromLesson(lsn: Lesson) {
    setTitle(lsn.title);
    setIsFree(lsn.isFree);
    setEstimatedDuration(lsn.estimatedDuration ? String(lsn.estimatedDuration) : "");
    setTextContent(lsn.textContent ?? "");
    setIsDirty(false);
  }

  async function handleSave(e?: React.FormEvent) {
    e?.preventDefault();
    if (!lesson) return;
    setSaving(true);
    try {
      const payload: Parameters<typeof updateLesson>[1] = {
        title: title.trim() || lesson.title,
        isFree,
        estimatedDuration: estimatedDuration ? parseInt(estimatedDuration, 10) : undefined,
      };
      // Only send textContent for text lessons
      if (lesson.contentType === "text") {
        payload.textContent = textContent;
      }
      const updated = await updateLesson(lesson._id, payload);
      setLesson(updated);
      setIsDirty(false);
      toast.success("Lesson saved");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save lesson");
    } finally {
      setSaving(false);
    }
  }

  async function handlePublishToggle() {
    if (!lesson) return;
    setPublishingLesson(true);
    try {
      const updated = await updateLesson(lesson._id, { isPublished: !lesson.isPublished });
      setLesson(updated);
      toast.success(updated.isPublished ? "Lesson published ✓" : "Lesson unpublished");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Cannot publish — check content is added");
    } finally {
      setPublishingLesson(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !lesson) return;
    try {
      setUploadProgress(0);
      const updated = await uploadLessonFile(
        lesson._id,
        file,
        lesson.contentType === "video" ? "video" : "file",
        (pct) => setUploadProgress(pct)
      );
      setLesson(updated);
      toast.success("File uploaded successfully");
    } catch {
      toast.error("File upload failed");
    } finally {
      setUploadProgress(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleEnableAssessment() {
    if (!lesson) return;
    try {
      const asmt = await createAssessment(lesson._id, {
        courseId: lesson.courseId,
        type: "quiz",
        title: `${lesson.title} Quiz`,
        passMark: 80,
      });
      setAssessment(asmt);
      toast.success("Assessment created");
    } catch {
      toast.error("Failed to create assessment");
    }
  }

  function markDirty() {
    setIsDirty(true);
  }

  if (loading || !lesson) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
      </div>
    );
  }

  const contentTypeLabel: Record<string, string> = {
    video: "Video Lesson",
    text: "Article / Text",
    file: "File / Document",
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-16">
      {/* Breadcrumb */}
      <Link
        href={`/admin/courses/${lesson.courseId}`}
        className="text-sm font-medium text-slate-400 hover:text-white inline-flex items-center gap-1.5 transition-colors"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
        Back to Course Builder
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded">
              {contentTypeLabel[lesson.contentType] ?? lesson.contentType}
            </span>
            {lesson.isFree && (
              <span className="text-xs font-bold uppercase tracking-wider text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">Free</span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">{lesson.title}</h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isDirty && (
            <span className="text-xs text-amber-400 font-medium animate-pulse">Unsaved changes</span>
          )}
          <button
            onClick={handlePublishToggle}
            disabled={publishingLesson}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              lesson.isPublished
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/25"
                : "bg-brand-600 hover:bg-brand-500 text-white"
            } disabled:opacity-50`}
          >
            {publishingLesson ? "..." : lesson.isPublished ? "Published" : "Publish Lesson"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left: Content Editor ──────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-6 bg-slate-900/60 border border-slate-800/60 rounded-2xl">
            <h2 className="text-base font-bold text-white mb-4">Lesson Content</h2>

            {/* ── Text / Article ── */}
            {lesson.contentType === "text" && (
              <div data-color-mode="dark">
                <MDEditor
                  value={textContent}
                  onChange={(v) => {
                    setTextContent(v ?? "");
                    markDirty();
                  }}
                  height={420}
                  preview="live"
                />
                <p className="text-xs text-slate-500 mt-2">Markdown supported. Save in settings panel →</p>
              </div>
            )}

            {/* ── Video / File ── */}
            {(lesson.contentType === "video" || lesson.contentType === "file") && (
              <div className="space-y-4">
                {/* Existing video player */}
                {lesson.videoUrl && (
                  <div className="aspect-video bg-black rounded-xl overflow-hidden border border-slate-800">
                    <video src={lesson.videoUrl} controls className="w-full h-full" />
                  </div>
                )}

                {/* Existing file */}
                {lesson.fileUrl && !lesson.videoUrl && (
                  <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700 flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-slate-700 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4 text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                      </div>
                      <span className="text-sm font-medium text-white truncate">{lesson.fileUrl.split("/").pop()}</span>
                    </div>
                    <a href={lesson.fileUrl} target="_blank" rel="noreferrer" className="text-brand-400 hover:text-brand-300 text-sm font-semibold ml-4 shrink-0">
                      Open ↗
                    </a>
                  </div>
                )}

                {/* Upload zone */}
                <div
                  className="relative group cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={lesson.contentType === "video" ? "video/*" : "*"}
                    onChange={handleFileUpload}
                    disabled={uploadProgress !== null}
                    className="sr-only"
                  />
                  <div className={`p-8 border-2 border-dashed rounded-xl transition-all text-center ${
                    uploadProgress !== null
                      ? "border-brand-500/50 bg-brand-500/5"
                      : "border-slate-700 group-hover:border-brand-500/60 group-hover:bg-brand-500/5 cursor-pointer"
                  }`}>
                    {uploadProgress !== null ? (
                      <div className="space-y-3">
                        <svg className="w-8 h-8 text-brand-400 mx-auto animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>
                        <div className="flex justify-between text-xs font-semibold text-brand-400">
                          <span>Uploading...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-brand-500 transition-all duration-300 rounded-full" style={{ width: `${uploadProgress}%` }} />
                        </div>
                      </div>
                    ) : (
                      <>
                        <svg className="w-8 h-8 text-slate-500 mx-auto mb-3 group-hover:text-brand-400 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>
                        <p className="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors">
                          {lesson.videoUrl || lesson.fileUrl ? "Replace" : "Upload"}{" "}
                          {lesson.contentType === "video" ? "video" : "file"}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {lesson.contentType === "video" ? "MP4, MOV, WebM — max 500MB" : "Any file type — max 20MB"}
                        </p>
                        <p className="text-xs text-slate-600 mt-2">Click or drag &amp; drop</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Settings ────────────────────────────────────────────────── */}
        <div className="space-y-4">
          <form onSubmit={handleSave} className="p-5 bg-slate-900/60 border border-slate-800/60 rounded-2xl space-y-4">
            <h2 className="text-base font-bold text-white">Settings</h2>

            {/* Title */}
            <div>
              <label className="form-label">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => { setTitle(e.target.value); markDirty(); }}
                className="admin-input"
                required
              />
            </div>

            {/* Estimated duration */}
            <div>
              <label className="form-label">Duration (minutes)</label>
              <input
                type="number"
                min={1}
                value={estimatedDuration}
                onChange={(e) => { setEstimatedDuration(e.target.value); markDirty(); }}
                placeholder="e.g. 10"
                className="admin-input"
              />
            </div>

            {/* Free preview toggle */}
            <label className="flex items-center gap-3 p-3 bg-slate-800/40 border border-slate-700/50 rounded-xl cursor-pointer hover:bg-slate-800/60 transition-colors">
              <input
                type="checkbox"
                checked={isFree}
                onChange={(e) => { setIsFree(e.target.checked); markDirty(); }}
                className="w-4 h-4 rounded border-slate-600 bg-slate-900 text-brand-500 focus:ring-brand-500 focus:ring-offset-slate-900"
              />
              <div>
                <div className="text-sm font-bold text-white">Free Preview</div>
                <div className="text-xs text-slate-400">Visible without subscription</div>
              </div>
            </label>

            <button
              type="submit"
              disabled={saving}
              className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                isDirty
                  ? "bg-brand-600 hover:bg-brand-500 text-white shadow-[0_4px_16px_rgba(37,99,235,0.3)]"
                  : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white"
              } disabled:opacity-50`}
            >
              {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {saving ? "Saving..." : isDirty ? "Save Changes" : "Saved"}
            </button>
          </form>

          {/* Assessment / Quiz */}
          <div className="bg-slate-900/60 border border-slate-800/60 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-800/60 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">Quiz</h2>
                <p className="text-xs text-slate-500 mt-0.5">Shown to students after lesson content</p>
              </div>
              {assessment && (
                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-lg">
                  Active
                </span>
              )}
            </div>

            <div className="p-5">
              {assessment ? (
                <QuizQuestionEditor
                  lessonId={lessonId}
                  assessmentId={assessment._id}
                  onDelete={() => setAssessment(null)}
                />
              ) : (
                <button
                  onClick={handleEnableAssessment}
                  className="w-full py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                  </svg>
                  Add Quiz to this Lesson
                </button>
              )}
            </div>
          </div>

          {/* Lesson meta */}
          <div className="p-5 bg-slate-900/60 border border-slate-800/60 rounded-2xl space-y-2">
            <h2 className="text-base font-bold text-white mb-3">Info</h2>
            <MetaRow label="Type" value={lesson.contentType} />
            <MetaRow label="Status" value={lesson.isPublished ? "Published" : "Draft"} />
            {lesson.estimatedDuration && (
              <MetaRow label="Duration" value={`${lesson.estimatedDuration} min`} />
            )}
            {lesson.videoDuration && (
              <MetaRow label="Video length" value={`${Math.round(lesson.videoDuration / 60)} min`} />
            )}
            <MetaRow label="Created" value={new Date(lesson.createdAt).toLocaleDateString()} />
          </div>
        </div>
      </div>
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-300 capitalize">{value}</span>
    </div>
  );
}
