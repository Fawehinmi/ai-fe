"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Alert, Badge, Button, Card, ErrorState, Input, PageLoader, useErrorDialog } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { Dialog } from "@/components/ui/Dialog";
import { TextArea } from "@/components/ui/TextArea";
import { FilePreview } from "@/components/grading/FilePreview";
import { QueueNav, useQueueNeighbours } from "@/components/grading/QueueNav";
import { emptyRubricValues, RubricScorer, rubricComplete, rubricScores, rubricTotal, type RubricValues } from "@/components/grading/RubricScorer";
import { Markdown } from "@/components/learn/Markdown";
import { WorkView } from "@/components/learn/activity/WorkView";
import { ACTIVITY_KIND_LABELS } from "@/lib/api/activities";
import {
  getPeerReviewsFor,
  getStaffSubmission,
  gradeSubmission,
  learnerName,
  returnSubmission,
  type StaffPeerReview,
  type StaffSubmissionView,
} from "@/lib/api/grading";
import { formatWhen } from "@/lib/api/learner-activities";
import { cn } from "@/lib/utils";

const round2 = (value: number) => Math.round(value * 100) / 100;

export default function MarkSubmissionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const showError = useErrorDialog();
  const { next } = useQueueNeighbours(id);

  const [view, setView] = useState<StaffSubmissionView | null>(null);
  const [peer, setPeer] = useState<{ reviews: StaffPeerReview[]; reviewsDisagree: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState(0);
  const [values, setValues] = useState<RubricValues>({});
  const [points, setPoints] = useState("");
  const [feedback, setFeedback] = useState("");
  const [waive, setWaive] = useState(false);
  const [saving, setSaving] = useState<"save" | "next" | null>(null);
  const [returning, setReturning] = useState(false);
  const [returnNote, setReturnNote] = useState("");
  const [sendingReturn, setSendingReturn] = useState(false);
  const [showBrief, setShowBrief] = useState(false);

  const apply = useCallback((data: StaffSubmissionView) => {
    setView(data);
    const grade = data.submission.grade;
    setValues(emptyRubricValues(data.activity.rubric, grade?.rubricScores.map((score) => ({ ...score, criterionId: String(score.criterionId) }))));
    setPoints(grade && !data.activity.rubric.length ? String(grade.rawPoints) : "");
    setFeedback(grade?.feedback ?? "");
    setWaive(grade?.penaltyWaived ?? false);
  }, []);

  const load = useCallback(async () => {
    try {
      const data = await getStaffSubmission(id);
      apply(data);
      setTab(0);
      setPeer(data.submission.reviewMode === "peer" ? await getPeerReviewsFor(id) : null);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [id, apply]);

  useEffect(() => {
    load();
  }, [load]);

  const back = (
    <Link href="/admin/marking" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Marking queue
    </Link>
  );

  if (failed) {
    return (
      <>
        <div className="mb-4">{back}</div>
        <Card>
          <ErrorState title="This submission didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!view) return <PageLoader />;

  const { submission, activity } = view;
  const current = submission.current;
  const hasRubric = activity.rubric.length > 0;
  const raw = hasRubric ? rubricTotal(activity.rubric, values) : Number(points) || 0;
  const penalty = current.isLate && !waive ? Math.min(activity.latePolicy.maxPenalty, current.lateDays * activity.latePolicy.penaltyPerDay) : 0;
  const final = round2(raw * (1 - penalty / 100));
  const percent = activity.maxPoints ? Math.round((final / activity.maxPoints) * 100) : 0;
  const ready = hasRubric ? rubricComplete(activity.rubric, values) : points !== "" && Number(points) <= activity.maxPoints;
  const returned = submission.status === "returned";
  const canReturn = activity.allowResubmission && submission.returnedCount < 1 && !returned;

  async function save(andNext: boolean) {
    setSaving(andNext ? "next" : "save");
    try {
      const updated = await gradeSubmission(id, {
        ...(hasRubric ? { rubricScores: rubricScores(activity.rubric, values) } : { points: Number(points) }),
        feedback: feedback.trim(),
        waivePenalty: waive,
      });
      toast.success(activity.holdGrades ? "Grade saved. It's held until you release it." : "Grade saved and released");
      if (andNext && next) router.push(next);
      else apply(updated);
    } catch (error) {
      showError({ title: "The grade wasn't saved", error });
    } finally {
      setSaving(null);
    }
  }

  async function sendBack() {
    setSendingReturn(true);
    try {
      await returnSubmission(id, returnNote.trim());
      toast.success("Returned to the learner");
      setReturning(false);
      if (next) router.push(next);
      else load();
    } catch (error) {
      showError({ title: "The work wasn't returned", error });
    } finally {
      setSendingReturn(false);
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {back}
        <QueueNav id={id} />
      </div>

      <header className="mb-6">
        <p className="text-sm text-muted-foreground">
          {ACTIVITY_KIND_LABELS[activity.kind]}, {view.course?.title}
        </p>
        <h1 className="mt-1 text-xl font-semibold text-foreground sm:text-2xl">
          {learnerName(view.learner)}
          <span className="font-normal text-muted-foreground">, {activity.title}</span>
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>Handed in {formatWhen(current.submittedAt)}</span>
          {current.version > 1 && <Badge>Version {current.version}</Badge>}
          {current.isLate && (
            <Badge tone="warning">
              {current.lateDays} day{current.lateDays === 1 ? "" : "s"} late
            </Badge>
          )}
          {submission.status === "graded" && (
            <Badge tone="success" dot>
              Graded
            </Badge>
          )}
          {returned && <Badge tone="warning">Returned for changes</Badge>}
          {submission.reviewMode === "peer" && <Badge tone="primary">{submission.peerFallback ? "Peer review overdue" : "Peer reviewed"}</Badge>}
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem] xl:items-start">
        <section aria-label="The work" className="min-w-0 space-y-5">
          {current.files.length > 0 && (
            <div className="space-y-3">
              {current.files.length > 1 && (
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Files">
                  {current.files.map((file, index) => (
                    <button
                      key={file.url}
                      type="button"
                      role="tab"
                      aria-selected={tab === index}
                      onClick={() => setTab(index)}
                      className={cn(
                        "max-w-[14rem] truncate rounded-md border px-3 py-1.5 text-sm transition-colors",
                        tab === index ? "border-primary bg-primary-soft text-primary" : "border-border text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {file.name}
                    </button>
                  ))}
                </div>
              )}
              <FilePreview key={current.files[tab]?.url} file={current.files[Math.min(tab, current.files.length - 1)]} />
            </div>
          )}
          {(current.links.length > 0 || current.text.trim()) && <WorkView files={[]} links={current.links} text={current.text} />}
          {!current.files.length && !current.links.length && !current.text.trim() && <p className="text-sm text-muted-foreground">Nothing was handed in.</p>}

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="ghost" onClick={() => setShowBrief((value) => !value)}>
              {showBrief ? "Hide the brief" : "Show the brief"}
            </Button>
          </div>
          {showBrief && activity.instructions.trim() && (
            <div className="rounded-md border border-border p-4">
              <Markdown source={activity.instructions} />
            </div>
          )}

          {submission.history.length > 0 && (
            <details className="rounded-md border border-border">
              <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-foreground">Earlier versions ({submission.history.length})</summary>
              <div className="space-y-5 border-t border-border p-4">
                {[...submission.history].reverse().map((version) => (
                  <div key={version.version} className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      Version {version.version}, {formatWhen(version.submittedAt)}
                    </p>
                    <WorkView {...version} />
                  </div>
                ))}
              </div>
            </details>
          )}

          {peer && (
            <section aria-label="Peer reviews" className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">Peer reviews</h2>
              {peer.reviewsDisagree && <Alert tone="warning">The reviewers&apos; scores differ by more than 30%. Check the work yourself.</Alert>}
              {peer.reviews.length === 0 ? (
                <p className="text-sm text-muted-foreground">No reviews yet.</p>
              ) : (
                <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
                  {peer.reviews.map((review) => (
                    <li key={review._id} className="px-4 py-3">
                      <div className="flex justify-between gap-3 text-sm">
                        <span className="text-foreground">{learnerName(review.reviewerId)}</span>
                        <span className="text-muted-foreground">
                          {review.status === "completed" ? `${review.points} marks` : review.status === "expired" ? "Expired" : "In progress"}
                          {review.version !== current.version ? ", earlier version" : ""}
                        </span>
                      </div>
                      {review.comment && <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{review.comment}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </section>

        <aside aria-label="Marking" className="space-y-5 rounded-lg border border-border bg-surface p-5 xl:sticky xl:top-20">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-base font-semibold text-foreground">Mark</h2>
            <p className="text-right">
              <span className="text-xl font-semibold tabular-nums text-foreground">{final}</span>
              <span className="text-sm text-muted-foreground">
                {" "}
                of {activity.maxPoints}, {percent}%
              </span>
            </p>
          </div>

          {returned ? (
            <Alert tone="info">This work is back with the learner for changes. It returns to your queue when they hand it in again.</Alert>
          ) : (
            <>
              {hasRubric ? (
                <RubricScorer rubric={activity.rubric} values={values} onChange={setValues} />
              ) : (
                <label className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-foreground">Marks</span>
                  <Input
                    type="number"
                    min={0}
                    max={activity.maxPoints}
                    step="0.5"
                    className="w-24 text-right tabular-nums"
                    value={points}
                    onChange={(event) => setPoints(event.target.value)}
                  />
                </label>
              )}

              {current.isLate && (
                <div className="space-y-2 border-t border-border pt-4 text-sm">
                  <p className="text-foreground">
                    {current.lateDays} day{current.lateDays === 1 ? "" : "s"} late:{" "}
                    {waive ? "no penalty" : `${penalty}% off (${round2(raw)} before the penalty)`}
                  </p>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input type="checkbox" className="size-4" checked={waive} onChange={(event) => setWaive(event.target.checked)} />
                    <span className="text-foreground">Waive the penalty</span>
                  </label>
                </div>
              )}

              <div className="space-y-1.5 border-t border-border pt-4">
                <label htmlFor="grade-feedback" className="text-sm font-medium text-foreground">
                  Feedback
                </label>
                <TextArea id="grade-feedback" rows={5} value={feedback} onChange={(event) => setFeedback(event.target.value)} />
              </div>

              <div className="flex flex-col gap-2">
                <Button loading={saving === "next"} disabled={!ready || saving !== null} onClick={() => save(Boolean(next))}>
                  {next ? "Save and next" : "Save grade"}
                  {activity.holdGrades ? " (held)" : ""}
                </Button>
                {next && (
                  <Button variant="ghost" size="sm" loading={saving === "save"} disabled={!ready || saving !== null} onClick={() => save(false)}>
                    Save and stay here
                  </Button>
                )}
                {canReturn && (
                  <Button variant="secondary" size="sm" onClick={() => setReturning(true)}>
                    Return for changes
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {activity.holdGrades ? "Grades for this activity are held until you release them." : "The learner sees the grade and gets an email as soon as you save."}
              </p>
            </>
          )}
        </aside>
      </div>

      <Dialog open={returning} onClose={() => setReturning(false)} title="Return for changes">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            The learner gets your note by email and hands in again. Each piece of work can be returned once.
          </p>
          <TextArea
            aria-label="What to change"
            rows={5}
            placeholder="What needs to change before you mark it."
            value={returnNote}
            onChange={(event) => setReturnNote(event.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setReturning(false)}>
              Cancel
            </Button>
            <Button loading={sendingReturn} disabled={!returnNote.trim()} onClick={sendBack}>
              Return to the learner
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
