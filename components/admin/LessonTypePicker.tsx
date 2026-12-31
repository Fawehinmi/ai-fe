"use client";

import { CONTENT_TYPE_DESCRIPTIONS, CONTENT_TYPE_LABELS, NEW_LESSON_TYPES, type ContentType } from "@/lib/api/lessons";
import { cn } from "@/lib/utils";

interface LessonTypePickerProps {
  value: ContentType;
  onChange: (type: ContentType) => void;
  name?: string;
  disabled?: boolean;
}

/** One list of lesson types with a plain description each */
export function LessonTypePicker({ value, onChange, name = "lesson-type", disabled }: LessonTypePickerProps) {
  const types = NEW_LESSON_TYPES.includes(value) ? NEW_LESSON_TYPES : [...NEW_LESSON_TYPES, value];
  return (
    <fieldset disabled={disabled} className="divide-y divide-border overflow-hidden rounded-lg border border-border">
      <legend className="sr-only">Lesson type</legend>
      {types.map((type) => (
        <label
          key={type}
          className={cn(
            "flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors first:rounded-t-md last:rounded-b-md",
            value === type ? "bg-primary-soft" : "hover:bg-muted"
          )}
        >
          <input
            type="radio"
            name={name}
            value={type}
            checked={value === type}
            onChange={() => onChange(type)}
            className="mt-1 size-4 shrink-0"
          />
          <span className="min-w-0">
            <span className={cn("block text-sm font-medium", value === type ? "text-primary" : "text-foreground")}>{CONTENT_TYPE_LABELS[type]}</span>
            <span className="block text-sm text-muted-foreground">{CONTENT_TYPE_DESCRIPTIONS[type]}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
