"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Badge, Button, useErrorDialog } from "@/components/ui";
import { Dialog } from "@/components/ui/Dialog";
import { TextArea } from "@/components/ui/TextArea";
import { Markdown } from "@/components/learn/Markdown";
import { REPORT_REASONS, reportPost, type ReportReason } from "@/lib/api/discussions";
import { cn } from "@/lib/utils";

/** A text box with a Write / Preview switch for Markdown */
export function MarkdownField({
  id,
  label,
  value,
  onChange,
  rows = 6,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  const [preview, setPreview] = useState(false);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        <div className="inline-flex rounded-md border border-border p-0.5 text-xs" role="tablist" aria-label="Write or preview">
          {(["Write", "Preview"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={(tab === "Preview") === preview}
              onClick={() => setPreview(tab === "Preview")}
              className={cn("rounded px-2.5 py-1 font-medium", (tab === "Preview") === preview ? "bg-primary-soft text-primary" : "text-muted-foreground")}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
      {preview ? (
        <div className="min-h-[8rem] rounded-md border border-border p-3">
          {value.trim() ? <Markdown source={value} /> : <p className="text-sm text-muted-foreground">Nothing to preview yet.</p>}
        </div>
      ) : (
        <TextArea id={id} rows={rows} placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
      <p className="text-xs text-muted-foreground">Markdown works: **bold**, `code`, and three backticks above and below a code block.</p>
    </div>
  );
}

export function StaffBadge({ label }: { label: string | null }) {
  if (!label) return null;
  return <Badge tone="primary">{label}</Badge>;
}

export function ReportDialog({ open, onClose, threadId, replyId }: { open: boolean; onClose: () => void; threadId: string; replyId?: string }) {
  const showError = useErrorDialog();
  const [reason, setReason] = useState<ReportReason>("abuse");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);

  async function send() {
    setSending(true);
    try {
      const result = await reportPost({ threadId, replyId, reason, note: note.trim() || undefined });
      toast.success(result.alreadyReported ? "You've already reported this. Staff will take a look." : "Thanks. Staff will take a look.");
      setNote("");
      onClose();
    } catch (error) {
      showError({ title: "Your report wasn't sent", error });
    } finally {
      setSending(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title={replyId ? "Report this reply" : "Report this thread"}>
      <div className="space-y-4">
        <fieldset className="space-y-2">
          <legend className="mb-1 text-sm text-muted-foreground">What's wrong with it?</legend>
          {REPORT_REASONS.map((option) => (
            <label key={option.value} className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <input type="radio" name="report-reason" className="size-4" checked={reason === option.value} onChange={() => setReason(option.value)} />
              {option.label}
            </label>
          ))}
        </fieldset>
        <TextArea aria-label="Anything staff should know (optional)" placeholder="Anything staff should know (optional)" rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
        <p className="text-xs text-muted-foreground">The author isn't told who reported it.</p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={sending} onClick={send}>
            Send report
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export function ReasonDialog({
  open,
  title,
  description,
  confirmLabel,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">{description}</p>
        <TextArea aria-label="Reason" placeholder="Reason, shown to the author" rows={3} value={reason} onChange={(event) => setReason(event.target.value)} />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            loading={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm(reason.trim());
                setReason("");
              } finally {
                setBusy(false);
              }
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
