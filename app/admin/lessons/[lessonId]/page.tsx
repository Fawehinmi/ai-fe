"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  ErrorState,
  Field,
  Input,
  PageHeader,
  PageLoader,
  useErrorDialog,
} from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { SelectInput } from "@/components/ui/SelectInput";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { FilePickButton, UploadProgress } from "@/components/admin/FilePickButton";
import { LessonAttachmentsPanel } from "@/components/admin/LessonAttachmentsPanel";
import { LessonQuizPanel } from "@/components/admin/LessonQuizPanel";
import {
  CONTENT_TYPE_LABELS,
  deleteLesson,
  getLesson,
  NEW_LESSON_TYPES,
  updateLesson,
  type ContentType,
  type Lesson,
  type UpdateLessonPayload,
} from "@/lib/api/lessons";
import { uploadFile } from "@/lib/upload";
import { cn } from "@/lib/utils";

const TEXT_LABELS: Partial<Record<ContentType, string>> = {
  text: "Lesson",
  coding: "Instructions",
  lab: "Instructions",
  project: "Project brief",
  link: "Note for learners (optional)",
};

const FILE_ACCEPT: Partial<Record<ContentType, string>> = {
  pdf: "application/pdf,.pdf",
  slides: ".pdf,.ppt,.pptx,.key,application/pdf",
};

export default function LessonEditorPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const showError = useErrorDialog();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [failed, setFailed] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const load = useCallback(async () => {
    try {
      setLesson(await getLesson(lessonId));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [lessonId]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return (
      <Card>
        <ErrorState title="This lesson didn't load" onRetry={load} />
      </Card>
    );
  }
  if (!lesson) return <PageLoader />;

  async function togglePublish() {
    if (!lesson) return;
    setPublishing(true);
    try {
      const updated = await updateLesson(lesson._id, { isPublished: !lesson.isPublished });
      setLesson(updated);
      toast.success(updated.isPublished ? "Lesson published" : "Lesson moved back to draft");
    } catch (error) {
      showError({ title: lesson.isPublished ? "The lesson wasn't unpublished" : "The lesson can't be published yet", error });
    } finally {
      setPublishing(false);
    }
  }

  return (
    <>
      <Link href={`/admin/courses/${lesson.courseId}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" />
        Back to the course
      </Link>
      <PageHeader
        title={lesson.title}
        description={`${CONTENT_TYPE_LABELS[lesson.contentType]}${lesson.estimatedDuration ? `, about ${lesson.estimatedDuration} minutes` : ""}`}
        actions={
          <Button variant={lesson.isPublished ? "secondary" : "primary"} loading={publishing} onClick={togglePublish}>
            {lesson.isPublished ? "Unpublish" : "Publish"}
          </Button>
        }
      />
      <div className="mb-6 flex flex-wrap gap-2">
        {lesson.isPublished ? (
          <Badge tone="success" dot>
            Published
          </Badge>
        ) : (
          <Badge dot>Draft</Badge>
        )}
        {lesson.isFree && <Badge tone="primary">Free preview</Badge>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <ContentEditor key={`${lesson._id}-${lesson.contentType}`} lesson={lesson} onSaved={setLesson} />
        <div className="space-y-6">
          <SettingsCard key={`${lesson._id}-settings`} lesson={lesson} onSaved={setLesson} />
          <LessonAttachmentsPanel lesson={lesson} onChange={setLesson} />
          <LessonQuizPanel lesson={lesson} />
          <DeleteLessonCard lesson={lesson} />
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Content, by lesson type

function ContentEditor({ lesson, onSaved }: { lesson: Lesson; onSaved: (lesson: Lesson) => void }) {
  const showError = useErrorDialog();
  const type = lesson.contentType;
  const usesText = Boolean(TEXT_LABELS[type]);
  const usesFile = ["pdf", "slides", "file", "lab"].includes(type);

  const [text, setText] = useState(lesson.textContent ?? "");
  const [embedUrl, setEmbedUrl] = useState(lesson.embedUrl ?? "");
  const [externalUrl, setExternalUrl] = useState(lesson.externalUrl ?? "");
  const [starterUrl, setStarterUrl] = useState(lesson.starterUrl ?? "");
  const [solution, setSolution] = useState(lesson.solutionContent ?? "");
  const [solutionUrl, setSolutionUrl] = useState(lesson.solutionUrl ?? "");
  const [videoSource, setVideoSource] = useState<"upload" | "link">(lesson.embedUrl && !lesson.videoUrl ? "link" : "upload");
  const [progress, setProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const payload: UpdateLessonPayload = {};
  if (usesText) payload.textContent = text;
  if (type === "video" && videoSource === "link") payload.embedUrl = embedUrl.trim();
  if (type === "link") payload.externalUrl = externalUrl.trim();
  if (type === "coding") {
    payload.starterUrl = starterUrl.trim();
    payload.solutionContent = solution;
    payload.solutionUrl = solutionUrl.trim();
  }
  const dirty = Object.entries(payload).some(([key, value]) => (value ?? "") !== ((lesson as unknown as Record<string, string>)[key] ?? ""));

  async function save() {
    setSaving(true);
    try {
      onSaved(await updateLesson(lesson._id, payload));
      toast.success("Content saved");
    } catch (error) {
      showError({ title: "The content wasn't saved", error });
    } finally {
      setSaving(false);
    }
  }

  async function uploadMain(file: File, purpose: "lesson-video" | "lesson-file") {
    setProgress(0);
    try {
      const uploaded = await uploadFile(file, { purpose, lessonId: lesson._id }, setProgress);
      onSaved(
        await updateLesson(
          lesson._id,
          purpose === "lesson-video"
            ? { videoUrl: uploaded.url, videoDuration: uploaded.duration ?? undefined, embedUrl: "" }
            : { fileUrl: uploaded.url, fileName: uploaded.originalName }
        )
      );
      toast.success("Uploaded");
    } catch (error) {
      showError({ title: "The upload didn't finish", error });
    } finally {
      setProgress(null);
    }
  }

  async function clear(changes: UpdateLessonPayload, message: string) {
    try {
      onSaved(await updateLesson(lesson._id, changes));
      toast.success(message);
    } catch (error) {
      showError({ title: "That change wasn't saved", error });
    }
  }

  return (
    <Card>
      <CardHeader title="Content" />
      <div className="mt-5 space-y-6">
        {type === "video" && (
          <section aria-label="Video" className="space-y-4">
            <div className="inline-flex rounded-md border border-border p-0.5" role="radiogroup" aria-label="Video source">
              {(["upload", "link"] as const).map((source) => (
                <button
                  key={source}
                  type="button"
                  role="radio"
                  aria-checked={videoSource === source}
                  onClick={() => setVideoSource(source)}
                  className={cn(
                    "h-8 rounded px-3 text-sm font-medium transition-colors",
                    videoSource === source ? "bg-primary-soft text-primary" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {source === "upload" ? "Upload a video" : "Use a video link"}
                </button>
              ))}
            </div>

            {videoSource === "upload" ? (
              <>
                {lesson.videoUrl ? (
                  <video src={lesson.videoUrl} controls preload="metadata" className="aspect-video w-full rounded-md bg-black" />
                ) : (
                  <p className="text-sm text-muted-foreground">No video yet. Large videos are sent in pieces, so slow connections are fine.</p>
                )}
                {progress !== null ? (
                  <UploadProgress percent={progress} />
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <FilePickButton label={lesson.videoUrl ? "Replace video" : "Choose a video"} accept="video/*" onPick={(file) => uploadMain(file, "lesson-video")} />
                    {lesson.videoUrl && (
                      <Button size="sm" variant="ghost" className="text-danger" onClick={() => clear({ videoUrl: "", videoDuration: 0 }, "Video removed")}>
                        Remove video
                      </Button>
                    )}
                  </div>
                )}
              </>
            ) : (
              <>
                <Field label="YouTube, Vimeo, Loom or Google Drive link" htmlFor="embed-url">
                  <Input id="embed-url" type="url" placeholder="https://www.youtube.com/watch?v=..." value={embedUrl} onChange={(event) => setEmbedUrl(event.target.value)} />
                </Field>
                {lesson.embedUrl && (
                  <iframe
                    src={lesson.embedUrl}
                    title="Video preview"
                    className="aspect-video w-full rounded-md border border-border"
                    allow="accelerometer; encrypted-media; fullscreen; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </>
            )}
          </section>
        )}

        {usesFile && (
          <section aria-label="File" className="space-y-3">
            <p className="text-sm font-medium text-foreground">{type === "lab" ? "Practical guide (optional)" : CONTENT_TYPE_LABELS[type]}</p>
            {lesson.fileUrl ? (
              <div className="flex flex-wrap items-center gap-3 rounded-md border border-border px-3 py-2.5">
                <a href={lesson.fileUrl} target="_blank" rel="noreferrer" className="min-w-0 flex-1 break-words text-sm text-foreground hover:text-primary">
                  {lesson.fileName || "Open the file"}
                </a>
                <Button size="sm" variant="ghost" className="text-danger" onClick={() => clear({ fileUrl: "", fileName: "" }, "File removed")}>
                  Remove
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No file yet.</p>
            )}
            {progress !== null ? (
              <UploadProgress percent={progress} />
            ) : (
              <FilePickButton label={lesson.fileUrl ? "Replace file" : "Choose a file"} accept={FILE_ACCEPT[type]} onPick={(file) => uploadMain(file, "lesson-file")} />
            )}
          </section>
        )}

        {type === "link" && (
          <Field label="Web address" htmlFor="external-url">
            <Input id="external-url" type="url" placeholder="https://" value={externalUrl} onChange={(event) => setExternalUrl(event.target.value)} />
          </Field>
        )}

        {usesText && (
          <section aria-label={TEXT_LABELS[type]} className="space-y-2">
            <p className="text-sm font-medium text-foreground">{TEXT_LABELS[type]}</p>
            <MarkdownEditor value={text} onChange={(value: string) => setText(value ?? "")} />
          </section>
        )}

        {type === "coding" && (
          <section aria-label="Starter and solution" className="space-y-4 border-t border-border pt-5">
            <Field label="Starter notebook, Colab or GitHub link (optional)" htmlFor="starter-url">
              <Input id="starter-url" type="url" placeholder="https://colab.research.google.com/..." value={starterUrl} onChange={(event) => setStarterUrl(event.target.value)} />
            </Field>
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">Solution</p>
              <p className="text-xs text-muted-foreground">Hidden until a learner chooses to reveal it.</p>
              <MarkdownEditor value={solution} onChange={(value: string) => setSolution(value ?? "")} />
            </div>
            <Field label="Solution notebook or repository link (optional)" htmlFor="solution-url">
              <Input id="solution-url" type="url" placeholder="https://" value={solutionUrl} onChange={(event) => setSolutionUrl(event.target.value)} />
            </Field>
          </section>
        )}

        {(usesText || type === "link" || (type === "video" && videoSource === "link") || type === "coding") && (
          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            {dirty && <span className="mr-auto text-sm text-muted-foreground">Unsaved changes</span>}
            <Button loading={saving} disabled={!dirty} onClick={save}>
              Save content
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------- Settings

function SettingsCard({ lesson, onSaved }: { lesson: Lesson; onSaved: (lesson: Lesson) => void }) {
  const showError = useErrorDialog();
  const [title, setTitle] = useState(lesson.title);
  const [type, setType] = useState<ContentType>(lesson.contentType);
  const [minutes, setMinutes] = useState(lesson.estimatedDuration ? String(lesson.estimatedDuration) : "");
  const [isFree, setIsFree] = useState(lesson.isFree);
  const [saving, setSaving] = useState(false);

  const types = NEW_LESSON_TYPES.includes(lesson.contentType) ? NEW_LESSON_TYPES : [...NEW_LESSON_TYPES, lesson.contentType];
  const dirty =
    title.trim() !== lesson.title ||
    type !== lesson.contentType ||
    (minutes ? Number(minutes) : undefined) !== lesson.estimatedDuration ||
    isFree !== lesson.isFree;

  async function save() {
    setSaving(true);
    try {
      onSaved(
        await updateLesson(lesson._id, {
          title: title.trim(),
          contentType: type,
          estimatedDuration: minutes ? Math.max(1, Number.parseInt(minutes, 10) || 1) : undefined,
          isFree,
        })
      );
      toast.success("Lesson settings saved");
    } catch (error) {
      showError({ title: "The settings weren't saved", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader title="Lesson settings" />
      <div className="mt-4 space-y-4">
        <Field label="Title" htmlFor="settings-title">
          <Input id="settings-title" value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <Field label="Type" htmlFor="settings-type">
          <SelectInput id="settings-type" value={type} onChange={(event) => setType(event.target.value as ContentType)}>
            {types.map((option) => (
              <option key={option} value={option}>
                {CONTENT_TYPE_LABELS[option]}
              </option>
            ))}
          </SelectInput>
        </Field>
        {type !== lesson.contentType && (
          <p className="text-xs text-muted-foreground">Content added for the old type is kept, in case you switch back.</p>
        )}
        <Field label="Minutes" htmlFor="settings-minutes">
          <Input id="settings-minutes" type="number" min={1} value={minutes} onChange={(event) => setMinutes(event.target.value)} />
        </Field>
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" className="mt-0.5 size-4" checked={isFree} onChange={(event) => setIsFree(event.target.checked)} />
          <span>
            <span className="block font-medium text-foreground">Free preview</span>
            <span className="block text-muted-foreground">Anyone signed in can open it, enrolled or not.</span>
          </span>
        </label>
        <Button fullWidth variant="secondary" loading={saving} disabled={!dirty || !title.trim()} onClick={save}>
          Save settings
        </Button>
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------- Delete

function DeleteLessonCard({ lesson }: { lesson: Lesson }) {
  const router = useRouter();
  const showError = useErrorDialog();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function remove() {
    setDeleting(true);
    try {
      await deleteLesson(lesson._id);
      toast.success("Lesson deleted");
      router.push(`/admin/courses/${lesson.courseId}`);
    } catch (error) {
      setDeleting(false);
      showError({ title: "The lesson wasn't deleted", error });
    }
  }

  return (
    <div className="border-t border-border pt-4">
      {confirming ? (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Delete this lesson, its quiz and everyone&apos;s quiz attempts?</p>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" className="text-danger" loading={deleting} onClick={remove}>
              Delete lesson
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button size="sm" variant="ghost" className="text-danger" onClick={() => setConfirming(true)}>
          Delete lesson
        </Button>
      )}
    </div>
  );
}
