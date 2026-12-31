"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, Field, Input, useErrorDialog } from "@/components/ui";
import { Dialog } from "@/components/ui/Dialog";
import { SelectInput } from "@/components/ui/SelectInput";
import {
  ACTIVITY_KIND_DESCRIPTIONS,
  ACTIVITY_KIND_LABELS,
  ACTIVITY_KINDS,
  createActivity,
  type ActivityKind,
  type CourseSection,
} from "@/lib/api/activities";
import { cn } from "@/lib/utils";

export function NewActivityDialog({ sections, defaultSectionId, onClose }: { sections: CourseSection[]; defaultSectionId?: string; onClose: () => void }) {
  const router = useRouter();
  const showError = useErrorDialog();
  const [kind, setKind] = useState<ActivityKind>("assignment");
  const [title, setTitle] = useState("");
  const [sectionId, setSectionId] = useState(defaultSectionId ?? sections[0]?._id ?? "");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const activity = await createActivity({ kind, title: title.trim(), sectionId });
      toast.success("Activity created");
      router.push(`/admin/activities/${activity._id}`);
    } catch (error) {
      setSaving(false);
      showError({ title: "The activity wasn't created", error });
    }
  }

  return (
    <Dialog open onClose={onClose} title="New activity">
      <form onSubmit={submit} className="space-y-5">
        <fieldset className="divide-y divide-border overflow-hidden rounded-lg border border-border">
          <legend className="sr-only">Kind of activity</legend>
          {ACTIVITY_KINDS.map((option) => (
            <label
              key={option}
              className={cn(
                "flex cursor-pointer items-start gap-3 px-4 py-2.5 transition-colors first:rounded-t-md last:rounded-b-md",
                kind === option ? "bg-primary-soft" : "hover:bg-muted"
              )}
            >
              <input type="radio" name="activity-kind" className="mt-1 size-4 shrink-0" checked={kind === option} onChange={() => setKind(option)} />
              <span>
                <span className={cn("block text-sm font-medium", kind === option ? "text-primary" : "text-foreground")}>{ACTIVITY_KIND_LABELS[option]}</span>
                <span className="block text-xs text-muted-foreground">{ACTIVITY_KIND_DESCRIPTIONS[option]}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <Field label="Title" htmlFor="activity-title">
          <Input id="activity-title" required placeholder="Week 3 practical: blinking LED with Arduino" value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>

        <Field label="Module" htmlFor="activity-section">
          <SelectInput id="activity-section" value={sectionId} onChange={(event) => setSectionId(event.target.value)}>
            {sections.map((section) => (
              <option key={section._id} value={section._id}>
                {section.weekNumber ? `Week ${section.weekNumber}: ` : ""}
                {section.title}
              </option>
            ))}
          </SelectInput>
        </Field>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} disabled={!title.trim() || !sectionId}>
            Create activity
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
