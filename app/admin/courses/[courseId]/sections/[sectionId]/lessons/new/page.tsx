"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { FileDrop } from "@/components/admin/FileDrop";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { Button, Card, CardHeader, CheckboxField, Field, Input, PageHeader, SegmentedControl, useErrorDialog } from "@/components/ui";
import { createLesson, uploadLessonFile, type ContentType } from "@/lib/api/lessons";
import { errorMessage } from "@/lib/utils";

const contentTypes = [
  { value: "video", label: "Video" },
  { value: "text", label: "Reading" },
  { value: "file", label: "File" },
] as const;

export default function CreateLessonPage() {
  const { courseId, sectionId } = useParams() as { courseId: string; sectionId: string };
  const router = useRouter();
  const showError = useErrorDialog();

  const [title, setTitle] = useState("");
  const [contentType, setContentType] = useState<ContentType>("video");
  const [duration, setDuration] = useState("");
  const [isFree, setIsFree] = useState(false);
  const [textContent, setTextContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);

  function changeType(next: ContentType) {
    setContentType(next);
    setFile(null);
    setFileError("");
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    if (contentType !== "text" && !file) {
      setFileError(contentType === "video" ? "Choose a video to upload." : "Choose a file to upload.");
      return;
    }

    setSaving(true);
    let createdId: string | null = null;
    try {
      const lesson = await createLesson(sectionId, {
        title: title.trim(),
        contentType,
        courseId,
        estimatedDuration: duration ? parseInt(duration, 10) : undefined,
        isFree,
        textContent: contentType === "text" ? textContent : undefined,
      });
      createdId = lesson._id;

      if (contentType !== "text" && file) {
        setProgress(0);
        await uploadLessonFile(lesson._id, file, contentType === "video" ? "video" : "file", setProgress);
      }

      toast.success("Lesson created");
      router.push(`/admin/courses/${courseId}`);
    } catch (error) {
      setSaving(false);
      setProgress(null);
      if (createdId) {
        const id = createdId;
        showError({
          title: "The lesson was created, but the upload didn't finish",
          message: `${errorMessage(error)} Open the lesson to upload the file again.`,
          actionLabel: "Open lesson",
          onAction: () => router.push(`/admin/lessons/${id}`),
        });
      } else {
        showError({ title: "The lesson wasn't created", error });
      }
    }
  }

  return (
    <>
      <PageHeader
        back={{ href: `/admin/courses/${courseId}`, label: "Course builder" }}
        title="New lesson"
        description="Add the content now. You can publish the lesson from its editor when it's ready."
      />

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card>
          <CardHeader
            title="Content"
            action={<SegmentedControl label="Lesson type" value={contentType} onChange={changeType} options={contentTypes} />}
          />
          <div className="mt-5">
            {contentType === "text" ? (
              <MarkdownEditor value={textContent} onChange={setTextContent} />
            ) : (
              <>
                <FileDrop
                  accept={contentType === "video" ? "video/*" : undefined}
                  disabled={saving}
                  progress={progress}
                  selectedName={file?.name}
                  selectedSize={file?.size}
                  title={contentType === "video" ? "Upload a video" : "Upload a file"}
                  hint={contentType === "video" ? "MP4, MOV or WebM, up to 500 MB" : "Any file type, up to 20 MB"}
                  onSelect={(selected) => {
                    setFile(selected);
                    setFileError("");
                  }}
                />
                {fileError && <p className="mt-2 text-sm text-danger">{fileError}</p>}
              </>
            )}
          </div>
        </Card>

        <Card className="space-y-4 self-start">
          <h2 className="text-base font-semibold text-foreground">Details</h2>
          <Field label="Title" htmlFor="lesson-title">
            <Input
              id="lesson-title"
              required
              placeholder="What is a neural network?"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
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
          <Button type="submit" fullWidth loading={saving}>
            {progress !== null ? `Uploading ${progress}%` : "Create lesson"}
          </Button>
        </Card>
      </form>
    </>
  );
}
