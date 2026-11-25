"use client";

import { useRef, useState } from "react";
import { Progress } from "@/components/ui/Progress";
import { Paperclip, Upload } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

interface FileDropProps {
  title: string;
  hint: string;
  accept?: string;
  disabled?: boolean;
  /** Upload progress 0-100, or null when not uploading */
  progress?: number | null;
  selectedName?: string;
  selectedSize?: number;
  onSelect: (file: File) => void;
}

/** Click to browse or drop a file. Shows the chosen file and upload progress. */
export function FileDrop({ title, hint, accept, disabled = false, progress = null, selectedName, selectedSize, onSelect }: FileDropProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const uploading = progress !== null;

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        tabIndex={-1}
        className="sr-only"
        disabled={disabled || uploading}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onSelect(file);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        disabled={disabled || uploading}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files?.[0];
          if (file && !disabled && !uploading) onSelect(file);
        }}
        className={cn(
          "flex w-full flex-col items-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors disabled:cursor-not-allowed",
          dragging ? "border-primary bg-primary-soft" : "border-border-strong hover:border-primary hover:bg-primary-soft/40"
        )}
      >
        {uploading ? (
          <span className="block w-full max-w-xs">
            <Upload className="mx-auto size-6 text-primary" />
            <span className="mt-3 block text-sm font-medium text-foreground">Uploading {progress}%</span>
            <Progress value={progress ?? 0} label="Upload progress" className="mt-2" />
          </span>
        ) : selectedName ? (
          <>
            <Paperclip className="size-6 text-primary" />
            <span className="mt-3 block max-w-full truncate text-sm font-medium text-foreground">{selectedName}</span>
            {selectedSize !== undefined && <span className="text-sm text-muted-foreground">{(selectedSize / (1024 * 1024)).toFixed(2)} MB</span>}
            <span className="mt-3 text-sm font-medium text-primary">Choose a different file</span>
          </>
        ) : (
          <>
            <Upload className="size-6 text-muted-foreground" />
            <span className="mt-3 text-sm font-medium text-foreground">{title}</span>
            <span className="mt-1 text-sm text-muted-foreground">{hint}</span>
            <span className="mt-3 text-xs text-muted-foreground">Click to browse, or drop a file here</span>
          </>
        )}
      </button>
    </div>
  );
}
