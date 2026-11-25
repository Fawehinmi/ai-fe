"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge, Button, Card, Chip, EmptyState, ErrorState, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { Flag } from "@/components/ui/icons-extra";
import { ReasonDialog } from "@/components/discussions/DiscussionParts";
import { formatPostTime, listReports, resolveReport, type StaffReportItem } from "@/lib/api/discussions";

type Status = "open" | "resolved" | "dismissed";

export default function ReportsPage() {
  const showError = useErrorDialog();
  const [status, setStatus] = useState<Status>("open");
  const [items, setItems] = useState<StaffReportItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [hiding, setHiding] = useState<StaffReportItem | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setItems((await listReports(status)).items);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [status]);

  useEffect(() => {
    setItems(null);
    load();
  }, [load]);

  async function act(item: StaffReportItem, action: "hide" | "dismiss", reason?: string) {
    setBusy(item.id);
    try {
      await resolveReport(item.id, action, reason);
      setItems((current) => current?.filter((entry) => entry.id !== item.id) ?? null);
      toast.success(action === "hide" ? "Hidden, and the author was told why" : "Reports dismissed");
    } catch (error) {
      showError({ title: "That report wasn't updated", error });
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageHeader title="Reports" description="Posts learners reported in the discussions you look after. Three reports hide a post automatically until you decide." />

      <div className="mb-5 flex gap-2">
        {(["open", "resolved", "dismissed"] as Status[]).map((option) => (
          <Chip key={option} selected={status === option} onClick={() => setStatus(option)}>
            {option === "open" ? "Waiting" : option === "resolved" ? "Hidden" : "Dismissed"}
          </Chip>
        ))}
      </div>

      {failed ? (
        <Card>
          <ErrorState title="Reports didn't load" onRetry={load} />
        </Card>
      ) : !items ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <Card>
          <EmptyState icon={<Flag className="size-5" />} title={status === "open" ? "Nothing to review" : "Nothing here"} description="Reported posts appear here." />
        </Card>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-md border border-border bg-surface p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">
                    {item.isReply ? "A reply in" : "Thread"}: {item.threadTitle}
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">{item.authorName}</p>
                  <p className="mt-1 text-sm text-foreground">{item.excerpt}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone="danger">
                    {item.reports.length} report{item.reports.length === 1 ? "" : "s"}
                  </Badge>
                  {item.hiddenAutomatically ? <Badge tone="warning">Hidden automatically</Badge> : item.hidden ? <Badge>Hidden</Badge> : null}
                </div>
              </div>

              <ul className="mt-3 space-y-1.5 border-t border-border pt-3">
                {item.reports.map((report, index) => (
                  <li key={index} className="text-sm">
                    <span className="font-medium text-foreground">{report.reasonLabel}</span>
                    <span className="text-muted-foreground">
                      , {report.reporterName}, {formatPostTime(report.createdAt)}
                    </span>
                    {report.note && <span className="block text-muted-foreground">{report.note}</span>}
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex flex-wrap gap-2">
                <Link href={item.link} className="inline-flex h-8 items-center rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-muted">
                  Open the post
                </Link>
                {status === "open" && (
                  <>
                    <Button size="sm" variant="secondary" className="text-danger" disabled={busy === item.id} onClick={() => setHiding(item)}>
                      Hide it
                    </Button>
                    <Button size="sm" variant="ghost" loading={busy === item.id} onClick={() => act(item, "dismiss")}>
                      {item.hiddenAutomatically ? "Dismiss and restore" : "Dismiss"}
                    </Button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <ReasonDialog
        open={hiding !== null}
        title="Hide this post"
        description="Learners stop seeing it. The author sees it marked hidden, with your reason, and gets a notification."
        confirmLabel="Hide"
        onClose={() => setHiding(null)}
        onConfirm={async (reason) => {
          const item = hiding;
          setHiding(null);
          if (item) await act(item, "hide", reason || undefined);
        }}
      />
    </>
  );
}
