"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, Card, CardHeader, Field, Input, useErrorDialog } from "@/components/ui";
import { SelectInput } from "@/components/ui/SelectInput";
import { FilePickButton, UploadProgress } from "@/components/admin/FilePickButton";
import {
  addLessonAttachment,
  ATTACHMENT_KIND_LABELS,
  removeLessonAttachment,
  updateLessonAttachment,
  type AttachmentKind,
  type Lesson,
} from "@/lib/api/lessons";
import { formatBytes, uploadFile } from "@/lib/upload";

function guessKind(format: string | null): AttachmentKind {
  const ext = (format ?? "").toLowerCase();
  if (["csv", "xlsx", "xls", "json", "parquet", "tsv", "zip"].includes(ext)) return "dataset";
  if (["py", "ipynb", "js", "ts", "r", "cpp", "ino", "c", "java"].includes(ext)) return "code";
  if (["ppt", "pptx", "key"].includes(ext)) return "slides";
  if (["pdf", "doc", "docx", "md", "txt"].includes(ext)) return "notes";
  return "other";
}

function withoutExtension(name: string): string {
  return name.replace(/\.[a-z0-9]{1,8}$/i, "").replace(/[_-]+/g, " ").trim() || name;
}

export function LessonAttachmentsPanel({ lesson, onChange }: { lesson: Lesson; onChange: (lesson: Lesson) => void }) {
  const showError = useErrorDialog();
  const [progress, setProgress] = useState<number | null>(null);
  const [addingLink, setAddingLink] = useState(false);
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const attachments = lesson.attachments ?? [];

  async function upload(file: File) {
    setProgress(0);
    try {
      const uploaded = await uploadFile(file, { purpose: "lesson-attachment", lessonId: lesson._id }, setProgress);
      onChange(
        await addLessonAttachment(lesson._id, {
          title: withoutExtension(uploaded.originalName),
          url: uploaded.url,
          kind: guessKind(uploaded.format),
          sizeBytes: uploaded.bytes,
          format: uploaded.format ?? undefined,
        })
      );
      toast.success("File added");
    } catch (error) {
      showError({ title: "The file wasn't added", error });
    } finally {
      setProgress(null);
    }
  }

  async function addLink(event: FormEvent) {
    event.preventDefault();
    setBusyId("link");
    try {
      onChange(await addLessonAttachment(lesson._id, { title: linkTitle.trim(), url: linkUrl.trim(), kind: "other" }));
      setLinkTitle("");
      setLinkUrl("");
      setAddingLink(false);
      toast.success("Link added");
    } catch (error) {
      showError({ title: "The link wasn't added", error });
    } finally {
      setBusyId(null);
    }
  }

  async function change(id: string, action: () => Promise<Lesson>, message: string) {
    setBusyId(id);
    try {
      onChange(await action());
      toast.success(message);
    } catch (error) {
      showError({ title: "That change wasn't saved", error });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Card>
      <CardHeader title="Files for learners" description="Datasets, code, notes or anything else to download." />

      {attachments.length > 0 && (
        <ul className="mt-4 divide-y divide-border border-y border-border">
          {attachments.map((attachment) => (
            <li key={attachment._id} className="space-y-2 py-3">
              <div className="flex items-start justify-between gap-2">
                <a href={attachment.url} target="_blank" rel="noreferrer" className="min-w-0 break-words text-sm font-medium text-foreground hover:text-primary">
                  {attachment.title}
                </a>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {[attachment.format?.toUpperCase(), attachment.sizeBytes ? formatBytes(attachment.sizeBytes) : null].filter(Boolean).join(", ")}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <SelectInput
                    aria-label={`Kind of file for ${attachment.title}`}
                    value={attachment.kind}
                    disabled={busyId === attachment._id}
                    onChange={(event) =>
                      change(
                        attachment._id,
                        () => updateLessonAttachment(lesson._id, attachment._id, { kind: event.target.value as AttachmentKind }),
                        "File updated"
                      )
                    }
                  >
                    {(Object.keys(ATTACHMENT_KIND_LABELS) as AttachmentKind[]).map((kind) => (
                      <option key={kind} value={kind}>
                        {ATTACHMENT_KIND_LABELS[kind]}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-danger"
                  disabled={busyId === attachment._id}
                  onClick={() => change(attachment._id, () => removeLessonAttachment(lesson._id, attachment._id), "File removed")}
                >
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 space-y-3">
        {progress !== null ? (
          <UploadProgress percent={progress} />
        ) : (
          <div className="flex flex-wrap gap-2">
            <FilePickButton label="Upload a file" onPick={upload} />
            {!addingLink && (
              <Button size="sm" variant="ghost" onClick={() => setAddingLink(true)}>
                Add a link
              </Button>
            )}
          </div>
        )}

        {addingLink && (
          <form onSubmit={addLink} className="space-y-3 rounded-md border border-border p-3">
            <Field label="Name" htmlFor="attachment-title">
              <Input id="attachment-title" required value={linkTitle} onChange={(event) => setLinkTitle(event.target.value)} />
            </Field>
            <Field label="Web address" htmlFor="attachment-url">
              <Input id="attachment-url" type="url" required placeholder="https://" value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} />
            </Field>
            <div className="flex gap-2">
              <Button type="submit" size="sm" loading={busyId === "link"}>
                Add link
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setAddingLink(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>
    </Card>
  );
}
