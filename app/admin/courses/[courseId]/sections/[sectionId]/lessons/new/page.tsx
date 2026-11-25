"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, Card, Field, Input, PageHeader, useErrorDialog } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { LessonTypePicker } from "@/components/admin/LessonTypePicker";
import { createLesson, type ContentType } from "@/lib/api/lessons";

export default function NewLessonPage() {
  const { courseId, sectionId } = useParams<{ courseId: string; sectionId: string }>();
  const router = useRouter();
  const showError = useErrorDialog();
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ContentType>("video");
  const [minutes, setMinutes] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const lesson = await createLesson(sectionId, {
        title: title.trim(),
        contentType: type,
        courseId,
        estimatedDuration: minutes ? Math.max(1, Number.parseInt(minutes, 10) || 1) : undefined,
      });
      toast.success("Lesson created");
      router.replace(`/admin/lessons/${lesson._id}`);
    } catch (error) {
      setSaving(false);
      showError({ title: "The lesson wasn't created", error });
    }
  }

  return (
    <>
      <Link href={`/admin/courses/${courseId}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" />
        Back to the course
      </Link>
      <PageHeader title="New lesson" description="Choose what kind of lesson it is. You'll add the content on the next page." />

      <Card className="max-w-2xl">
        <form onSubmit={submit} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
            <Field label="Title" htmlFor="lesson-title">
              <Input id="lesson-title" required placeholder="Variables and data types" value={title} onChange={(event) => setTitle(event.target.value)} />
            </Field>
            <Field label="Minutes (optional)" htmlFor="lesson-minutes">
              <Input id="lesson-minutes" type="number" min={1} value={minutes} onChange={(event) => setMinutes(event.target.value)} />
            </Field>
          </div>

          <LessonTypePicker value={type} onChange={setType} />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} disabled={!title.trim()}>
              Create lesson
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
