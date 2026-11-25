"use client";

import type { ChangeEvent } from "react";
import { cn } from "@/lib/utils";

interface FilePickButtonProps {
  label: string;
  accept?: string;
  disabled?: boolean;
  onPick: (file: File) => void;
  className?: string;
}

/** A native file input styled as a secondary button. Keyboard and screen-reader friendly. */
export function FilePickButton({ label, accept, disabled, onPick, className }: FilePickButtonProps) {
  function handle(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onPick(file);
  }
  return (
    <label
      className={cn(
        "inline-flex h-9 cursor-pointer items-center rounded-md border border-border bg-surface px-3 text-sm font-medium text-foreground transition-colors",
        "hover:border-border-strong focus-within:ring-2 focus-within:ring-primary/30",
        disabled && "pointer-events-none opacity-60",
        className
      )}
    >
      <input type="file" accept={accept} disabled={disabled} className="sr-only" onChange={handle} />
      {label}
    </label>
  );
}

/** A slim progress line with a label, used while uploading */
export function UploadProgress({ percent, label = "Uploading" }: { percent: number; label?: string }) {
  return (
    <div className="space-y-1.5" role="status" aria-live="polite">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        <span className="tabular-nums">{percent}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-primary transition-[width]" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
