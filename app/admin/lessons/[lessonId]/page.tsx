"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import QuizQuestionEditor from "@/components/QuizQuestionEditor";
import { FileDrop } from "@/components/admin/FileDrop";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CheckboxField,
  EmptyState,
  ErrorState,
  Field,
  Input,
  PageHeader,
  PageLoader,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { ListChecks, Paperclip, Plus } from "@/components/ui/icons";
import { createAssessment, getAssessment, type Assessment } from "@/lib/api/assessments";
import { getLesson, updateLesson, uploadLessonFile, type Lesson, type UpdateLessonPayload } from "@/lib/api/lessons";
import { errorMessage, formatDate } from "@/lib/utils";

const typeLabels: Record<string, string> = { video: "Video", text: "Reading", file: "File" };

export default function LessonEditorPage() {
  const { lessonId } = useParams() as { lessonId: string };
  const confirm = useConfirm();
  const showError = useErrorDialog();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [failed, setFailed] = useState(false);
  const [title, setTitle] = useState("");
  const [isFree, setIsFree] = useState(false);
  const [duration, setDuration] = useState("");
  const [textContent, setTextContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [addingQuiz, setAddingQuiz] = useState(false);

  const syncForm = useCallback((source: Lesson) => {
    setTitle(source.title);
    setIsFree(source.isFree);
    setDuration(source.estimatedDuration ? String(source.estimatedDuration) : "");
    setTextContent(source.textContent ?? "");
  }, []);

  const load = useCallback(async () => {
    try {
      const data = await getLesson(lessonId);
      setLesson(data);
      syncForm(data);
      setAssessment(await getAssessment(lessonId).catch(() => null));
    } catch {
      setFailed(true);
    }
  }, [lessonId, syncForm]);

  useEffect(() => {
    load();
  }, [load]);

  const dirty =
    lesson !== null &&
    (title !== lesson.title ||
      isFree !== lesson.isFree ||
      duration !== (lesson.estimatedDuration ? String(lesson.estimatedDuration) : "") ||
      (lesson.contentType === "text" && textContent !== (lesson.textContent ?? "")));

  // Warn before leaving the page with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  if (failed) {
    return (
      <Card>
        <ErrorState
          title="This lesson didn't load"
          onRetry={() => {
            setFailed(false);
            load();
          }}
        />
      </Card>
    );
  }

  if (!lesson) return <PageLoader />;

  const kind = lesson.contentType === "video" ? "video" : "file";
  const hasMedia = Boolean(lesson.videoUrl || lesson.fileUrl);

  async function save(event?: FormEvent) {
    event?.preventDefault();
    if (!lesson) return;
    setSaving(true);
    try {
      const payload: UpdateLessonPayload = {
        title: title.trim() || lesson.title,
        isFree,
        estimatedDuration: duration ? parseInt(duration, 10) : undefined,
      };
      if (lesson.contentType === "text") payload.textContent = textContent;
      const updated = await updateLesson(lesson._id, payload);
      setLesson(updated);
      syncForm(updated);
      toast.success("Lesson saved");
    } catch (error) {
      showError({ title: "The lesson wasn't saved", error, actionLabel: "Try again", onAction: () => save() });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish() {
    if (!lesson) return;
    if (lesson.isPublished) {
      const confirmed = await confirm({
        title: "Unpublish this lesson?",
        description: "Learners won't see it until you publish it again.",
        confirmLabel: "Unpublish",
      });
      if (!confirmed) return;
    }
    setPublishing(true);
    try {
      const updated = await updateLesson(lesson._id, { isPublished: !lesson.isPublished });
      setLesson(updated);
      toast.success(updated.isPublished ? "Lesson published" : "Lesson unpublished");
    } catch (error) {
      showError({
        title: lesson.isPublished ? "The lesson wasn't unpublished" : "The lesson wasn't published",
        message: errorMessage(error, "Add content to the lesson first, then try again."),
      });
    } finally {
      setPublishing(false);
    }
  }

  async function upload(file: File) {
    if (!lesson) return;
    setUploadProgress(0);
    try {
      const updated = await uploadLessonFile(lesson._id, file, kind, setUploadProgress);
      setLesson(updated);
      toast.success(kind === "video" ? "Video uploaded" : "File uploaded");
    } catch (error) {
      showError({ title: "The upload didn't finish", error });
    } finally {
      setUploadProgress(null);
    }
  }

  async function addQuiz() {
    if (!lesson) return;
    setAddingQuiz(true);
    try {
      const created = await createAssessment(lesson._id, {
        courseId: lesson.courseId,
        type: "quiz",
        title: `${lesson.title} quiz`,
        passMark: 80,
      });
      setAssessment(created);
      toast.success("Quiz added");
    } catch (error) {
      showError({ title: "The quiz wasn't added", error });
    } finally {
      setAddingQuiz(false);
    }
  }

  const fileName = lesson.fileUrl ? lesson.fileUrl.split("/").pop()?.split("?")[0] ?? "Lesson file" : "";

  return (
    <>
      <PageHeader
        back={{ href: `/admin/courses/${lesson.courseId}`, label: "Course builder" }}
        title={lesson.title}
        meta={
          <>
            <Badge>{typeLabels[lesson.contentType] ?? lesson.contentType}</Badge>
            <Badge tone={lesson.isPublished ? "success" : "neutral"} dot>
              {lesson.isPublished ? "Live" : "Draft"}
            </Badge>
            {lesson.isFree && <Badge tone="success">Free preview</Badge>}
          </>
        }
        actions={
          <Button
            variant={lesson.isPublished ? "secondary" : "primary"}
            loading={publishing}
            disabled={dirty}
            title={dirty ? "Save your changes first" : undefined}
            onClick={togglePublish}
          >
            {lesson.isPublished ? "Unpublish" : "Publish lesson"}
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader title="Content" description={lesson.contentType === "text" ? "Written in Markdown." : undefined} />
            <div className="mt-5 space-y-4">
              {lesson.contentType === "text" ? (
                <MarkdownEditor value={textContent} onChange={setTextContent} />
              ) : (
                <>
                  {lesson.videoUrl && (
                    <video src={lesson.videoUrl} controls className="aspect-video w-full rounded-lg border border-border bg-black" />
                  )}
                  {lesson.fileUrl && !lesson.videoUrl && (
                    <div className="flex items-center gap-3 rounded-md border border-border p-3">
                      <Paperclip className="text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{fileName}</span>
                      <a href={lesson.fileUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary hover:underline">
                        Open
                      </a>
                    </div>
                  )}
                  <FileDrop
                    accept={kind === "video" ? "video/*" : undefined}
                    progress={uploadProgress}
                    title={hasMedia ? `Replace the ${kind}` : `Upload a ${kind}`}
                    hint={kind === "video" ? "MP4, MOV or WebM, up to 500 MB" : "Any file type, up to 20 MB"}
                    onSelect={upload}
                  />
                </>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Quiz"
              description="Shown to learners after the lesson content."
              action={
                assessment ? (
                  <Badge tone="success" dot>
                    On
                  </Badge>
                ) : undefined
              }
            />
            <div className="mt-5">
              {assessment ? (
                <QuizQuestionEditor lessonId={lessonId} assessmentId={assessment._id} onDelete={() => setAssessment(null)} />
              ) : (
                <EmptyState
                  bordered
                  icon={<ListChecks className="size-5" />}
                  title="No quiz on this lesson"
                  description="Add a short quiz to check understanding before learners move on."
                  action={
                    <Button icon={<Plus />} loading={addingQuiz} onClick={addQuiz}>
                      Add a quiz
                    </Button>
                  }
                />
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <form id="lesson-settings" onSubmit={save} className="space-y-4">
              <h2 className="text-base font-semibold text-foreground">Settings</h2>
              <Field label="Title" htmlFor="lesson-title">
                <Input id="lesson-title" required value={title} onChange={(event) => setTitle(event.target.value)} />
              </Field>
              <Field label="Duration in minutes" htmlFor="lesson-duration" optional>
                <Input id="lesson-duration" type="number" min={1} placeholder="10" value={duration} onChange={(event) => setDuration(event.target.value)} />
              </Field>
              <CheckboxField
                label="Free preview"
                description="Marked as a free preview in the course outline."
                checked={isFree}
                onChange={(event) => setIsFree(event.target.checked)}
              />
            </form>
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-foreground">Details</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <InfoRow label="Type" value={typeLabels[lesson.contentType] ?? lesson.contentType} />
              <InfoRow label="Status" value={lesson.isPublished ? "Live" : "Draft"} />
              {lesson.estimatedDuration ? <InfoRow label="Duration" value={`${lesson.estimatedDuration} min`} /> : null}
              {lesson.videoDuration ? <InfoRow label="Video length" value={`${Math.round(lesson.videoDuration / 60)} min`} /> : null}
              <InfoRow label="Created" value={formatDate(lesson.createdAt)} />
            </dl>
          </Card>
        </div>
      </div>

      {dirty && (
        <div className="sticky bottom-0 z-10 mt-6 flex flex-wrap items-center justify-end gap-3 rounded-lg border border-border bg-surface p-4 shadow-overlay">
          <span className="mr-auto text-sm font-medium text-warning">You have unsaved changes</span>
          <Button variant="secondary" disabled={saving} onClick={() => syncForm(lesson)}>
            Discard
          </Button>
          <Button loading={saving} onClick={() => save()}>
            Save changes
          </Button>
        </div>
      )}
    </>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground">{value}</dd>
    </div>
  );
}
