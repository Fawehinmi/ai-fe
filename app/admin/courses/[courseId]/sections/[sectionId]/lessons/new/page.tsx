"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import dynamic from "next/dynamic";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
  loading: () => <div className="h-[420px] bg-slate-900 rounded border border-slate-800 animate-pulse" />
});

import { createLesson, uploadLessonFile, type ContentType } from "@/lib/api/lessons";

export default function CreateLessonPage() {
  const { courseId, sectionId } = useParams() as { courseId: string; sectionId: string };
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [contentType, setContentType] = useState<ContentType>("video");
  const [estimatedDuration, setEstimatedDuration] = useState("");
  const [isFree, setIsFree] = useState(false);
  const [textContent, setTextContent] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    if (contentType !== "text" && !selectedFile) {
      toast.error("Please select a file to upload");
      return;
    }

    setSaving(true);
    try {
      // 1. Create the lesson (including textContent if applicable)
      const payload = {
        title: title.trim(),
        contentType,
        courseId,
        estimatedDuration: estimatedDuration ? parseInt(estimatedDuration, 10) : undefined,
        isFree,
        textContent: contentType === "text" ? textContent : undefined,
      };

      const newLesson = await createLesson(sectionId, payload);

      // 2. Upload file if applicable
      if (contentType !== "text" && selectedFile) {
        setUploadProgress(0);
        await uploadLessonFile(
          newLesson._id,
          selectedFile,
          contentType === "video" ? "video" : "file",
          (pct) => setUploadProgress(pct)
        );
      }

      toast.success("Lesson created successfully");
      router.push(`/admin/courses/${courseId}`);
      router.refresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create lesson");
    } finally {
      setSaving(false);
      setUploadProgress(null);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-16">
      <Link
        href={`/admin/courses/${courseId}`}
        className="text-sm font-medium text-slate-400 hover:text-white inline-flex items-center gap-1.5 transition-colors"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
        Back to Course Builder
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white tracking-tight">Create New Lesson</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="p-6 bg-slate-900/60 border border-slate-800/60 rounded-2xl">
            <h2 className="text-base font-bold text-white mb-4">Lesson Content</h2>

            {contentType === "text" ? (
              <div data-color-mode="dark">
                <MDEditor
                  value={textContent}
                  onChange={(v) => setTextContent(v ?? "")}
                  height={420}
                  preview="live"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div
                  className="relative group cursor-pointer"
                  onClick={() => !saving && fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={contentType === "video" ? "video/*" : "*"}
                    onChange={handleFileChange}
                    disabled={saving}
                    className="sr-only"
                  />
                  <div className={`p-12 border-2 border-dashed rounded-xl transition-all text-center flex flex-col items-center justify-center ${
                    selectedFile
                      ? "border-brand-500/50 bg-brand-500/5"
                      : "border-slate-700 group-hover:border-brand-500/60 group-hover:bg-brand-500/5 cursor-pointer"
                  }`}>
                    {uploadProgress !== null ? (
                      <div className="space-y-3 w-full max-w-xs">
                        <svg className="w-8 h-8 text-brand-400 mx-auto animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>
                        <div className="flex justify-between text-xs font-semibold text-brand-400">
                          <span>Uploading...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-brand-500 transition-all duration-300 rounded-full" style={{ width: `${uploadProgress}%` }} />
                        </div>
                      </div>
                    ) : selectedFile ? (
                      <>
                        <svg className="w-10 h-10 text-brand-400 mx-auto mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                        <p className="text-sm font-semibold text-white">{selectedFile.name}</p>
                        <p className="text-xs text-slate-400 mt-1">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                        <p className="text-xs text-brand-400 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">Click to replace</p>
                      </>
                    ) : (
                      <>
                        <svg className="w-10 h-10 text-slate-500 mx-auto mb-3 group-hover:text-brand-400 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>
                        <p className="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors">
                          Select {contentType === "video" ? "video" : "file"} to upload
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {contentType === "video" ? "MP4, MOV, WebM — max 500MB" : "Any file type — max 20MB"}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <form id="create-lesson-form" onSubmit={handleCreate} className="p-5 bg-slate-900/60 border border-slate-800/60 rounded-2xl space-y-4">
            <h2 className="text-base font-bold text-white">Lesson Details</h2>

            <div>
              <label className="form-label">Title <span className="text-brand-400">*</span></label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Introduction to React"
                className="admin-input"
                required
              />
            </div>

            <div>
              <label className="form-label">Content Type</label>
              <select
                value={contentType}
                onChange={(e) => {
                  setContentType(e.target.value as ContentType);
                  setSelectedFile(null);
                  setTextContent("");
                }}
                className="admin-input"
              >
                <option value="video">📹 Video</option>
                <option value="text">📄 Article / Text</option>
                <option value="file">📎 File / Document</option>
              </select>
            </div>

            <div>
              <label className="form-label">Estimated Duration (minutes)</label>
              <input
                type="number"
                min={1}
                value={estimatedDuration}
                onChange={(e) => setEstimatedDuration(e.target.value)}
                placeholder="e.g. 10"
                className="admin-input"
              />
            </div>

            <label className="flex items-center gap-3 p-3 bg-slate-800/40 border border-slate-700/50 rounded-xl cursor-pointer hover:bg-slate-800/60 transition-colors">
              <input
                type="checkbox"
                checked={isFree}
                onChange={(e) => setIsFree(e.target.checked)}
                className="w-4 h-4 rounded border-slate-600 bg-slate-900 text-brand-500 focus:ring-brand-500 focus:ring-offset-slate-900"
              />
              <div>
                <div className="text-sm font-bold text-white">Free Preview</div>
                <div className="text-xs text-slate-400">Available without subscription</div>
              </div>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 mt-4 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-500 text-white disabled:opacity-50"
            >
              {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {saving ? "Creating Lesson..." : "Create Lesson"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
