"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Alert, Badge, Button, Card, ErrorState, Input, PageLoader, useErrorDialog } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { MarkdownField, ReasonDialog, ReportDialog, StaffBadge } from "@/components/discussions/DiscussionParts";
import { Markdown } from "@/components/learn/Markdown";
import {
  acceptAnswer,
  deleteReply,
  deleteThread,
  formatPostTime,
  getThread,
  moderateReply,
  moderateThread,
  replyTo,
  toggleHelpful,
  updateReply,
  updateThread,
  type ReplyView,
  type ThreadView,
} from "@/lib/api/discussions";
import { cn } from "@/lib/utils";

export default function ThreadPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Thread />
    </Suspense>
  );
}

function Thread() {
  const { threadId } = useParams<{ threadId: string }>();
  const courseIdParam = useSearchParams().get("courseId");
  const router = useRouter();
  const showError = useErrorDialog();

  const [view, setView] = useState<ThreadView | null>(null);
  const [failed, setFailed] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [posting, setPosting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [reporting, setReporting] = useState<{ replyId?: string } | null>(null);
  const [hiding, setHiding] = useState<{ replyId?: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setView(await getThread(threadId));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [threadId]);

  useEffect(() => {
    load();
  }, [load]);

  // Notifications link to #reply-<id>
  useEffect(() => {
    if (!view || typeof window === "undefined" || !window.location.hash) return;
    const id = window.location.hash.slice(1);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ block: "center" });
      setHighlight(id);
      const timer = setTimeout(() => setHighlight(null), 2500);
      return () => clearTimeout(timer);
    }
  }, [view]);

  async function run(key: string, action: () => Promise<ThreadView | void>, message?: string) {
    setBusy(key);
    try {
      const result = await action();
      if (result) setView(result);
      if (message) toast.success(message);
    } catch (error) {
      showError({ title: "That didn't work", error });
    } finally {
      setBusy(null);
    }
  }

  const courseId = courseIdParam ?? view?.space.courseId ?? null;
  const pathname = usePathname();
  const hubHref = pathname.startsWith("/admin") ? "/admin/discussions" : courseId ? `/discussions?courseId=${courseId}` : null;
  const back = hubHref ? (
    <Link href={hubHref} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Discussion
    </Link>
  ) : (
    <button type="button" onClick={() => router.back()} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Back
    </button>
  );

  if (failed) {
    return (
      <div className="mx-auto max-w-3xl">
        {back}
        <Card>
          <ErrorState title="This thread didn't load" description="It may have been deleted or hidden." onRetry={load} />
        </Card>
      </div>
    );
  }
  if (!view) return <PageLoader />;

  const { thread, space, replies } = view;
  const moderator = space.moderator;

  return (
    <div className="mx-auto max-w-3xl">
      {back}

      <article className="space-y-4">
        <header>
          <p className="text-sm text-muted-foreground">{space.space === "course" ? `${space.label}, course discussion` : space.label}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {thread.pinned && <Badge tone="primary">Pinned</Badge>}
            {thread.kind === "question" ? (
              thread.acceptedReplyId ? (
                <Badge tone="success" dot>
                  Answered
                </Badge>
              ) : (
                <Badge>Question</Badge>
              )
            ) : (
              <Badge>Discussion</Badge>
            )}
            {thread.locked && <Badge>Locked</Badge>}
          </div>
          {editing ? (
            <Input className="mt-3" aria-label="Title" value={editTitle} onChange={(event) => setEditTitle(event.target.value)} />
          ) : (
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{thread.title}</h1>
          )}
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{thread.author}</span>
            <StaffBadge label={thread.staffLabel} />
            <span>{formatPostTime(thread.createdAt)}</span>
            {thread.editedAt && <span>(edited)</span>}
          </p>
        </header>

        {thread.hidden && (
          <Alert tone="warning">Hidden by staff{thread.hiddenReason ? `: ${thread.hiddenReason}` : "."} Only you and staff can see it.</Alert>
        )}

        {editing ? (
          <div className="space-y-3">
            <MarkdownField id="edit-thread" label="Post" value={editBody} onChange={setEditBody} rows={8} />
            <div className="flex gap-2">
              <Button
                loading={busy === "edit"}
                disabled={!editTitle.trim() || !editBody.trim()}
                onClick={() =>
                  run("edit", async () => {
                    const updated = await updateThread(thread._id, { title: editTitle.trim(), body: editBody.trim() });
                    setEditing(false);
                    return updated;
                  }, "Saved")
                }
              >
                Save
              </Button>
              <Button variant="ghost" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Markdown source={thread.body} />
        )}

        {!editing && (
          <div className="flex flex-wrap items-center gap-1 border-b border-border pb-4">
            {thread.canEdit && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditTitle(thread.title);
                  setEditBody(thread.body);
                  setEditing(true);
                }}
              >
                Edit
              </Button>
            )}
            {!thread.mine && (
              <Button size="sm" variant="ghost" onClick={() => setReporting({})}>
                Report
              </Button>
            )}
            {moderator && (
              <>
                <Button size="sm" variant="ghost" loading={busy === "pin"} onClick={() => run("pin", () => moderateThread(thread._id, { pinned: !thread.pinned }), thread.pinned ? "Unpinned" : "Pinned")}>
                  {thread.pinned ? "Unpin" : "Pin"}
                </Button>
                <Button size="sm" variant="ghost" loading={busy === "lock"} onClick={() => run("lock", () => moderateThread(thread._id, { locked: !thread.locked }), thread.locked ? "Unlocked" : "Locked")}>
                  {thread.locked ? "Unlock" : "Lock"}
                </Button>
                {thread.hidden ? (
                  <Button size="sm" variant="ghost" loading={busy === "unhide"} onClick={() => run("unhide", () => moderateThread(thread._id, { hidden: false }), "Visible again")}>
                    Unhide
                  </Button>
                ) : (
                  <Button size="sm" variant="ghost" className="text-danger" onClick={() => setHiding({})}>
                    Hide
                  </Button>
                )}
              </>
            )}
            {thread.canDelete &&
              (confirmDelete ? (
                <span className="flex items-center gap-1">
                  <span className="px-2 text-sm text-muted-foreground">Delete the thread{thread.replyCount ? " and its replies" : ""}?</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="text-danger"
                    loading={busy === "delete"}
                    onClick={() =>
                      run("delete", async () => {
                        await deleteThread(thread._id);
                        toast.success("Thread deleted");
                        if (hubHref) router.push(hubHref);
                        else router.back();
                      })
                    }
                  >
                    Delete
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
                    Keep
                  </Button>
                </span>
              ) : (
                <Button size="sm" variant="ghost" className="text-danger" onClick={() => setConfirmDelete(true)}>
                  Delete
                </Button>
              ))}
          </div>
        )}
      </article>

      <section aria-label="Replies" className="mt-6 space-y-4">
        <h2 className="text-base font-semibold text-foreground">
          {replies.length} repl{replies.length === 1 ? "y" : "ies"}
        </h2>
        <ol className="space-y-4">
          {replies.map((item) => (
            <ReplyItem
              key={item._id}
              reply={item}
              highlighted={highlight === `reply-${item._id}`}
              canAccept={thread.canAccept}
              moderator={moderator}
              busy={busy}
              onAccept={(accept) => run(`accept-${item._id}`, () => acceptAnswer(thread._id, accept ? item._id : null), accept ? "Marked as the answer" : "Answer cleared")}
              onHelpful={() =>
                run(`helpful-${item._id}`, async () => {
                  const result = await toggleHelpful(item._id);
                  setView((current) =>
                    current
                      ? { ...current, replies: current.replies.map((entry) => (entry._id === item._id ? { ...entry, ...result } : entry)) }
                      : current
                  );
                })
              }
              onSave={(body) => run(`save-${item._id}`, () => updateReply(item._id, body), "Saved")}
              onDelete={() => run(`delete-${item._id}`, () => deleteReply(item._id), "Reply deleted")}
              onReport={() => setReporting({ replyId: item._id })}
              onHide={() => setHiding({ replyId: item._id })}
              onUnhide={() => run(`unhide-${item._id}`, () => moderateReply(item._id, { hidden: false }), "Visible again")}
            />
          ))}
        </ol>

        {thread.canReply ? (
          <div className="space-y-3 border-t border-border pt-5">
            <MarkdownField id="reply-body" label="Your reply" value={reply} onChange={setReply} rows={5} />
            <Button
              loading={posting}
              disabled={!reply.trim()}
              onClick={async () => {
                setPosting(true);
                try {
                  setView(await replyTo(thread._id, reply.trim()));
                  setReply("");
                  toast.success("Reply posted");
                } catch (error) {
                  showError({ title: "Your reply wasn't posted", error });
                } finally {
                  setPosting(false);
                }
              }}
            >
              Post reply
            </Button>
          </div>
        ) : (
          <Alert tone="info">This thread is locked. Only staff can reply.</Alert>
        )}
      </section>

      <ReportDialog open={reporting !== null} onClose={() => setReporting(null)} threadId={thread._id} replyId={reporting?.replyId} />
      <ReasonDialog
        open={hiding !== null}
        title={hiding?.replyId ? "Hide this reply" : "Hide this thread"}
        description="Learners stop seeing it. The author still sees it, marked hidden, with your reason."
        confirmLabel="Hide"
        onClose={() => setHiding(null)}
        onConfirm={async (reason) => {
          const target = hiding;
          setHiding(null);
          await run(
            "hide",
            () => (target?.replyId ? moderateReply(target.replyId, { hidden: true, reason }) : moderateThread(thread._id, { hidden: true, reason })),
            "Hidden"
          );
        }}
      />
    </div>
  );
}

function ReplyItem({
  reply,
  highlighted,
  canAccept,
  moderator,
  busy,
  onAccept,
  onHelpful,
  onSave,
  onDelete,
  onReport,
  onHide,
  onUnhide,
}: {
  reply: ReplyView;
  highlighted: boolean;
  canAccept: boolean;
  moderator: boolean;
  busy: string | null;
  onAccept: (accept: boolean) => void;
  onHelpful: () => void;
  onSave: (body: string) => Promise<void>;
  onDelete: () => void;
  onReport: () => void;
  onHide: () => void;
  onUnhide: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(reply.body);
  const [confirming, setConfirming] = useState(false);

  return (
    <li
      id={`reply-${reply._id}`}
      className={cn(
        "rounded-md border bg-surface p-4 transition-shadow",
        reply.accepted ? "border-success" : "border-border",
        highlighted && "ring-2 ring-primary/40"
      )}
    >
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium text-foreground">{reply.author}</span>
        <StaffBadge label={reply.staffLabel} />
        {reply.accepted && (
          <Badge tone="success" dot>
            Accepted answer
          </Badge>
        )}
        <span className="text-muted-foreground">{formatPostTime(reply.createdAt)}</span>
        {reply.editedAt && <span className="text-muted-foreground">(edited)</span>}
      </div>

      {reply.hidden && (
        <p className="mt-2 text-sm text-danger">Hidden by staff{reply.hiddenReason ? `: ${reply.hiddenReason}` : "."}</p>
      )}

      {editing ? (
        <div className="mt-3 space-y-3">
          <MarkdownField id={`edit-${reply._id}`} label="Reply" value={body} onChange={setBody} rows={5} />
          <div className="flex gap-2">
            <Button
              size="sm"
              loading={busy === `save-${reply._id}`}
              disabled={!body.trim()}
              onClick={async () => {
                await onSave(body.trim());
                setEditing(false);
              }}
            >
              Save
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-2">
          <Markdown source={reply.body} />
        </div>
      )}

      {!editing && (
        <div className="mt-3 flex flex-wrap items-center gap-1">
          <Button
            size="sm"
            variant={reply.markedHelpful ? "secondary" : "ghost"}
            disabled={reply.mine || busy === `helpful-${reply._id}`}
            aria-pressed={reply.markedHelpful}
            onClick={onHelpful}
          >
            Helpful{reply.helpfulCount ? ` (${reply.helpfulCount})` : ""}
          </Button>
          {canAccept && (
            <Button size="sm" variant="ghost" loading={busy === `accept-${reply._id}`} onClick={() => onAccept(!reply.accepted)}>
              {reply.accepted ? "Remove as answer" : "Accept as answer"}
            </Button>
          )}
          {reply.mine && (
            <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
              Edit
            </Button>
          )}
          {!reply.mine && (
            <Button size="sm" variant="ghost" onClick={onReport}>
              Report
            </Button>
          )}
          {moderator &&
            (reply.hidden ? (
              <Button size="sm" variant="ghost" onClick={onUnhide}>
                Unhide
              </Button>
            ) : (
              <Button size="sm" variant="ghost" className="text-danger" onClick={onHide}>
                Hide
              </Button>
            ))}
          {(reply.mine || moderator) &&
            (confirming ? (
              <span className="flex items-center gap-1">
                <Button size="sm" variant="secondary" className="text-danger" loading={busy === `delete-${reply._id}`} onClick={onDelete}>
                  Delete
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
                  Keep
                </Button>
              </span>
            ) : (
              <Button size="sm" variant="ghost" className="text-danger" onClick={() => setConfirming(true)}>
                Delete
              </Button>
            ))}
        </div>
      )}
    </li>
  );
}
