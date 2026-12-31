"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Alert, Badge, Button, Card, CardHeader, EmptyState, ErrorState, Field, Input, PageHeader, PageLoader,
  Panel, useErrorDialog } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { ClassSessionDialog } from "@/components/admin/ClassSessionDialog";
import {
  ATTENDANCE_LABELS,
  ATTENDANCE_ORDER,
  closeCheckIn,
  deleteClassSession,
  formatDay,
  formatTimeRange,
  getClassSession,
  listManageableCohorts,
  openCheckIn,
  saveRegister,
  SESSION_MODE_LABELS,
  sessionCohortName,
  sessionCourseTitle,
  updateClassSession,
  type AttendanceStatus,
  type ClassSessionDetail,
  type ManageableCohort,
} from "@/lib/api/class-sessions";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<AttendanceStatus, string> = {
  present: "bg-success-soft text-success",
  late: "bg-warning-soft text-warning",
  absent: "bg-danger-soft text-danger",
  excused: "bg-muted text-foreground",
};

function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

function countdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export default function ClassPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const showError = useErrorDialog();
  const now = useNow(1000);

  const [session, setSession] = useState<ClassSessionDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [marks, setMarks] = useState<Record<string, AttendanceStatus | null>>({});
  const saved = useRef<Record<string, AttendanceStatus | null>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [cohorts, setCohorts] = useState<ManageableCohort[]>([]);
  const [editing, setEditing] = useState(false);
  const [projecting, setProjecting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  /** Takes fresh data from the server without losing marks the user hasn't saved yet */
  const apply = useCallback((detail: ClassSessionDetail) => {
    setSession(detail);
    setMarks((current) => {
      const next: Record<string, AttendanceStatus | null> = {};
      for (const entry of detail.register) {
        const unsaved = entry.userId in current && current[entry.userId] !== saved.current[entry.userId];
        next[entry.userId] = unsaved ? current[entry.userId] : entry.status;
      }
      return next;
    });
    saved.current = Object.fromEntries(detail.register.map((entry) => [entry.userId, entry.status]));
  }, []);

  const load = useCallback(async () => {
    try {
      apply(await getClassSession(id));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [id, apply]);

  useEffect(() => {
    load();
    listManageableCohorts()
      .then(setCohorts)
      .catch(() => undefined);
  }, [load]);

  const checkInOpen = Boolean(session?.checkIn.open && session.checkIn.closesAt && new Date(session.checkIn.closesAt).getTime() > now);

  // Watch people check in
  useEffect(() => {
    if (!checkInOpen) return;
    const timer = setInterval(() => {
      getClassSession(id)
        .then(apply)
        .catch(() => undefined);
    }, 10_000);
    return () => clearInterval(timer);
  }, [checkInOpen, id, apply]);

  useEffect(() => {
    if (!projecting) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setProjecting(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [projecting]);

  async function run(key: string, action: () => Promise<ClassSessionDetail>, message: string) {
    setBusy(key);
    try {
      apply(await action());
      toast.success(message);
      return true;
    } catch (error) {
      showError({ title: "That didn't work", error });
      return false;
    } finally {
      setBusy(null);
    }
  }

  const back = (
    <Link href="/admin/classes" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Classes
    </Link>
  );

  if (failed) {
    return (
      <>
        {back}
        <Card>
          <ErrorState title="This class didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!session) {
    return (
      <>
        {back}
        <PageLoader />
      </>
    );
  }

  const cancelled = session.status === "cancelled";
  const changed = session.register.filter((entry) => marks[entry.userId] && marks[entry.userId] !== entry.status);
  const counts = ATTENDANCE_ORDER.map((status) => ({ status, count: Object.values(marks).filter((mark) => mark === status).length }));
  const unmarked = session.register.filter((entry) => !marks[entry.userId]).length;
  const course = sessionCourseTitle(session);
  const remaining = session.checkIn.closesAt ? new Date(session.checkIn.closesAt).getTime() - now : 0;

  return (
    <>
      {back}
      <PageHeader
        title={session.title}
        description={`${formatDay(session.startsAt)}, ${formatTimeRange(session.startsAt, session.endsAt)}. ${sessionCohortName(session)}${course ? `, ${course}` : ""}.`}
        actions={
          !cancelled ? (
            <Button variant="secondary" onClick={() => setEditing(true)}>
              Edit class
            </Button>
          ) : undefined
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        {cancelled ? <Badge tone="danger">Cancelled</Badge> : <Badge>{SESSION_MODE_LABELS[session.mode]}</Badge>}
        {session.venue && session.mode !== "online" && <span>{session.venue}</span>}
        {session.meetingUrl && session.mode !== "physical" && (
          <a href={session.meetingUrl} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
            Open the meeting link
          </a>
        )}
        {session.recordingUrl && (
          <a href={session.recordingUrl} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
            Recording
          </a>
        )}
      </div>

      {cancelled && session.cancelReason && <Alert tone="warning" className="mb-6">{session.cancelReason}</Alert>}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        <Card padding="none">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="font-semibold text-foreground">Register</h2>
              <p className="text-sm text-muted-foreground">
                {counts
                  .filter((item) => item.count)
                  .map((item) => `${item.count} ${ATTENDANCE_LABELS[item.status].toLowerCase()}`)
                  .join(", ") || "No one marked yet"}
                {unmarked && session.register.length ? `, ${unmarked} not marked` : ""}
              </p>
            </div>
            {!cancelled && session.register.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setMarks((current) => Object.fromEntries(session.register.map((entry) => [entry.userId, current[entry.userId] ?? "present"])))
                }
              >
                Mark everyone else present
              </Button>
            )}
          </div>

          {session.register.length === 0 ? (
            <EmptyState title="No learners in this cohort yet" description="Learners appear here once they've paid for their place." />
          ) : (
            <ul className="divide-y divide-border">
              {session.register.map((entry) => (
                <li key={entry.userId} className="flex flex-col gap-3 px-5 py-3 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{entry.name}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {entry.studentId ?? entry.email}
                      {entry.method === "check_in" && entry.checkedInAt ? ", checked in themselves" : ""}
                    </p>
                  </div>
                  <div className="flex w-fit shrink-0 divide-x divide-border overflow-hidden rounded-md border border-border" role="group" aria-label={`Attendance for ${entry.name}`}>
                    {ATTENDANCE_ORDER.map((status) => {
                      const active = marks[entry.userId] === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          disabled={cancelled}
                          aria-pressed={active}
                          onClick={() => setMarks((current) => ({ ...current, [entry.userId]: status }))}
                          className={cn(
                            "h-9 px-2 text-sm min-[360px]:px-3 transition-colors focus-visible:-outline-offset-2 disabled:opacity-50",
                            active ? cn("font-medium", STATUS_STYLES[status]) : "bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
                          )}
                        >
                          {ATTENDANCE_LABELS[status]}
                        </button>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {changed.length > 0 && (
            <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-border bg-surface px-5 py-3">
              <span className="text-sm text-muted-foreground">
                {changed.length} unsaved change{changed.length === 1 ? "" : "s"}
              </span>
              <Button
                loading={busy === "register"}
                onClick={() =>
                  run(
                    "register",
                    () => saveRegister(session._id, changed.map((entry) => ({ userId: entry.userId, status: marks[entry.userId]! }))),
                    "Register saved"
                  )
                }
              >
                Save register
              </Button>
            </div>
          )}
        </Card>

        <div className="space-y-6">
          {!cancelled && (
            <Panel aria-label="Self check-in">
              {checkInOpen && session.checkIn.code ? (
                <>
                  <h2 className="text-sm text-panel-muted">Check-in code</h2>
                  <p className="mt-2 text-4xl font-semibold tabular-nums tracking-[0.12em]">{session.checkIn.code}</p>
                  <p className="mt-2 text-sm text-panel-muted">Closes in {countdown(remaining)}. Learners enter it on their Schedule page.</p>
                  <div className="mt-6 flex flex-col gap-2">
                    <Button variant="panel" onClick={() => setProjecting(true)}>
                      Show full screen
                    </Button>
                    <Button variant="panel-outline" loading={busy === "close"} onClick={() => run("close", () => closeCheckIn(session._id), "Check-in closed")}>
                      Close check-in
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <h2 className="font-semibold">Self check-in</h2>
                  <p className="mt-1 text-sm text-panel-muted">
                    Show a code in class. Learners enter it on their Schedule page. More than 15 minutes after the start counts as late.
                  </p>
                  <Button
                    variant="panel"
                    className="mt-5"
                    fullWidth
                    loading={busy === "open"}
                    onClick={() => run("open", () => openCheckIn(session._id, 15), "Check-in is open")}
                  >
                    Open for 15 minutes
                  </Button>
                </>
              )}
            </Panel>
          )}

          <Card>
            <CardHeader title="Change this class" />
            <div className="mt-4 space-y-3">
              {!cancelled &&
                (cancelling ? (
                  <div className="space-y-2">
                    <Field label="Reason, shown to learners" htmlFor="cancel-reason">
                      <Input id="cancel-reason" value={cancelReason} onChange={(event) => setCancelReason(event.target.value)} />
                    </Field>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="text-danger"
                        loading={busy === "cancel"}
                        onClick={() =>
                          run("cancel", () => updateClassSession(session._id, { status: "cancelled", cancelReason: cancelReason.trim() }), "Class cancelled").then(
                            (ok) => ok && setCancelling(false)
                          )
                        }
                      >
                        Cancel the class
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setCancelling(false)}>
                        Keep it
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button size="sm" variant="secondary" fullWidth onClick={() => setCancelling(true)}>
                    Cancel this class
                  </Button>
                ))}
              {cancelled && (
                <Button
                  size="sm"
                  variant="secondary"
                  fullWidth
                  loading={busy === "restore"}
                  onClick={() => run("restore", () => updateClassSession(session._id, { status: "scheduled", cancelReason: "" }), "Class restored")}
                >
                  Restore this class
                </Button>
              )}
              {confirmDelete ? (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Delete this class? Classes with attendance can only be cancelled.</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="text-danger"
                      loading={busy === "delete"}
                      onClick={async () => {
                        setBusy("delete");
                        try {
                          await deleteClassSession(session._id);
                          toast.success("Class deleted");
                          router.push("/admin/classes");
                        } catch (error) {
                          setBusy(null);
                          setConfirmDelete(false);
                          showError({ title: "The class wasn't deleted", error });
                        }
                      }}
                    >
                      Delete
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
                      Keep it
                    </Button>
                  </div>
                </div>
              ) : (
                <Button size="sm" variant="danger-ghost" fullWidth onClick={() => setConfirmDelete(true)}>
                  Delete class
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>

      {projecting && checkInOpen && session.checkIn.code && (
        <div role="dialog" aria-modal="true" aria-label="Check-in code" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background p-6">
          <p className="text-lg text-muted-foreground">{session.title}</p>
          <p className="mt-2 text-base text-muted-foreground">Enter this code on your Schedule page</p>
          <p className="mt-6 font-semibold tabular-nums leading-none tracking-[0.15em] text-foreground" style={{ fontSize: "min(28vw, 40vh)" }}>
            {session.checkIn.code}
          </p>
          <p className="mt-6 text-xl tabular-nums text-muted-foreground">Closes in {countdown(remaining)}</p>
          <Button className="mt-10" variant="secondary" onClick={() => setProjecting(false)}>
            Back to the register
          </Button>
        </div>
      )}

      {editing && (
        <ClassSessionDialog
          session={session}
          cohorts={cohorts}
          onClose={() => setEditing(false)}
          onSaved={(detail) => {
            apply(detail);
            setEditing(false);
          }}
        />
      )}
    </>
  );
}
