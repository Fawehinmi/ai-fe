"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge, Button, Card, Chip, EmptyState, ErrorState, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { Inbox } from "@/components/ui/icons-extra";
import { TextArea } from "@/components/ui/TextArea";
import { relativeTime } from "@/lib/api/notifications";
import { listEnquiries, TOPIC_LABELS, updateEnquiry, type Enquiry, type EnquiryStatus } from "@/lib/api/site-admin";

const STATUS: { value: EnquiryStatus | ""; label: string }[] = [
  { value: "new", label: "New" },
  { value: "replied", label: "Replied" },
  { value: "closed", label: "Closed" },
  { value: "", label: "All" },
];

function whatsapp(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7) return null;
  return `https://wa.me/${digits.startsWith("0") ? `234${digits.slice(1)}` : digits}`;
}

export default function EnquiriesPage() {
  const showError = useErrorDialog();
  const [status, setStatus] = useState<EnquiryStatus | "">("new");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Awaited<ReturnType<typeof listEnquiries>> | null>(null);
  const [failed, setFailed] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await listEnquiries(status, page));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [status, page]);

  useEffect(() => {
    load();
  }, [load]);

  async function change(item: Enquiry, changes: { status?: EnquiryStatus; staffNote?: string }, message: string) {
    setBusy(item._id);
    try {
      await updateEnquiry(item._id, changes);
      toast.success(message);
      await load();
    } catch (error) {
      showError({ title: "The enquiry wasn't updated", error });
    } finally {
      setBusy(null);
    }
  }

  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <PageHeader title="Enquiries" description="Messages sent from the contact page." />
      <div className="mb-5 flex gap-2 overflow-x-auto">
        {STATUS.map((option) => (
          <Chip key={option.label} selected={status === option.value} count={option.value ? data?.statusCounts[option.value] ?? 0 : undefined} onClick={() => { setStatus(option.value); setPage(1); }}>
            {option.label}
          </Chip>
        ))}
      </div>

      {failed ? (
        <Card><ErrorState title="Enquiries didn't load" onRetry={load} /></Card>
      ) : !data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <Card><EmptyState icon={<Inbox className="size-5" />} title={status === "new" ? "No new messages" : "Nothing here"} description="Messages from the contact page appear here." /></Card>
      ) : (
        <ul className="space-y-3">
          {data.items.map((item) => {
            const chat = item.phone ? whatsapp(item.phone) : null;
            const note = notes[item._id] ?? item.staffNote;
            return (
              <li key={item._id} className="rounded-md border border-border bg-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-foreground">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.email}
                      {item.phone ? `, ${item.phone}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge>{TOPIC_LABELS[item.topic] ?? item.topic}</Badge>
                    {item.status === "new" ? <Badge tone="primary" dot>New</Badge> : item.status === "replied" ? <Badge tone="success" dot>Replied</Badge> : <Badge>Closed</Badge>}
                    <span className="text-xs text-muted-foreground">{relativeTime(item.createdAt)}</span>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line text-foreground">{item.message}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={`mailto:${item.email}?subject=${encodeURIComponent("Re: your message to AI-BBI")}`}
                    className="inline-flex h-8 items-center rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    Reply by email
                  </a>
                  {chat && (
                    <a href={chat} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-muted">
                      WhatsApp
                    </a>
                  )}
                  {item.status !== "replied" && <Button size="sm" variant="secondary" disabled={busy === item._id} onClick={() => change(item, { status: "replied" }, "Marked as replied")}>Mark replied</Button>}
                  {item.status !== "closed" ? (
                    <Button size="sm" variant="ghost" disabled={busy === item._id} onClick={() => change(item, { status: "closed" }, "Closed")}>Close</Button>
                  ) : (
                    <Button size="sm" variant="ghost" disabled={busy === item._id} onClick={() => change(item, { status: "new" }, "Reopened")}>Reopen</Button>
                  )}
                </div>

                <div className="mt-4 space-y-2 border-t border-border pt-4">
                  <TextArea aria-label="Private note" placeholder="Private note for staff" rows={2} value={note} onChange={(event) => setNotes((current) => ({ ...current, [item._id]: event.target.value }))} />
                  {note !== item.staffNote && (
                    <Button size="sm" variant="secondary" loading={busy === item._id} onClick={() => change(item, { staffNote: note }, "Note saved")}>Save note</Button>
                  )}
                  {item.handledBy && (
                    <p className="text-xs text-muted-foreground">
                      Last handled by {[item.handledBy.firstName, item.handledBy.lastName].filter(Boolean).join(" ")}
                      {item.handledAt ? `, ${relativeTime(item.handledAt)}` : ""}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {lastPage > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>Page {page} of {lastPage}</span>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <Button size="sm" variant="secondary" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}
    </>
  );
}
