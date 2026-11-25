"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Alert, Badge, Button, Card, ErrorState, Input, PageLoader, useErrorDialog } from "@/components/ui";
import { TextArea } from "@/components/ui/TextArea";
import { FilePickButton, UploadProgress } from "@/components/admin/FilePickButton";
import { Markdown } from "@/components/learn/Markdown";
import { WorkView } from "@/components/learn/activity/WorkView";
import { formatWhen, type LearnerActivity } from "@/lib/api/learner-activities";
import {
  getMySubmission,
  getPeerOverview,
  requestPeerTask,
  signSubmissionUpload,
  submitWork,
  type MySubmissionView,
  type PeerOverview,
  type SubmissionVersion,
  type SubmittedFile,
  type SubmittedLink,
} from "@/lib/api/learner-submissions";
import { formatBytes, uploadSigned } from "@/lib/upload";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-foreground">{value}</dd>
    </div>
  );
}

export function SubmissionActivity({ activity: summary }: { activity: LearnerActivity }) {
  const [view, setView] = useState<MySubmissionView | null>(null);
  const [peer, setPeer] = useState<PeerOverview | null>(null);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [data, overview] = await Promise.all([getMySubmission(summary._id), getPeerOverview(summary._id)]);
      setView(data);
      setPeer(overview);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [summary._id]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return (
      <Card>
        <ErrorState title="This activity didn't load" onRetry={load} />
      </Card>
    );
  }
  if (!view) return <PageLoader />;

  const { activity, submission } = view;
  const rules = activity.submission;
  const showForm = view.canSubmit && (!submission || submission.status === "returned" || editing);

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 gap-4 rounded-md border border-border bg-surface p-4 sm:grid-cols-4">
        <Fact label="Marks" value={String(activity.maxPoints)} />
        <Fact label="Due" value={view.dueAt ? formatWhen(view.dueAt) : "No deadline"} />
        <Fact
          label="Late work"
          value={activity.latePolicy.allowLate ? `${activity.latePolicy.penaltyPerDay}% off a day, up to ${activity.latePolicy.maxPenalty}%` : "Not accepted"}
        />
        <Fact
          label="Hand in"
          value={[
            rules.allowFiles ? `up to ${rules.maxFiles} file${rules.maxFiles === 1 ? "" : "s"}` : null,
            rules.allowLinks ? "links" : null,
            rules.allowText ? "text" : null,
          ]
            .filter(Boolean)
            .join(", ")}
        />
      </dl>

      {activity.instructions.trim() && <Markdown source={activity.instructions} />}

      {activity.rubric.length > 0 && (
        <section aria-label="How it's marked">
          <h2 className="mb-3 text-base font-semibold text-foreground">How it&apos;s marked</h2>
          <ul className="divide-y divide-border rounded-md border border-border bg-surface">
            {activity.rubric.map((criterion) => (
              <li key={criterion._id} className="px-4 py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-foreground">{criterion.title}</p>
                  <span className="shrink-0 text-xs text-muted-foreground">{criterion.maxPoints} marks</span>
                </div>
                {criterion.description && <p className="mt-0.5 text-sm text-muted-foreground">{criterion.description}</p>}
                {criterion.levels.length > 0 && (
                  <p className="mt-1 text-xs text-muted-foreground">{criterion.levels.map((level) => `${level.label} ${level.points}`).join(", ")}</p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {submission?.status === "graded" && submission.grade && <GradeCard view={view} />}
      {submission?.gradePending && <Alert tone="info">Your work has been graded. Your instructor will release grades soon.</Alert>}
      {submission?.status === "returned" && (
        <Alert tone="warning">
          <span className="block font-medium">Your instructor returned your work for changes</span>
          <span className="mt-1 block whitespace-pre-line">{submission.returnNote}</span>
        </Alert>
      )}

      {submission && !showForm && (
        <section aria-label="What you handed in" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground">What you handed in</h2>
            <p className="text-sm text-muted-foreground">
              {formatWhen(submission.current.submittedAt)}
              {submission.versions > 1 ? `, version ${submission.current.version}` : ""}
              {submission.current.isLate ? `, ${submission.current.lateDays} day${submission.current.lateDays === 1 ? "" : "s"} late` : ""}
            </p>
          </div>
          <WorkView {...submission.current} />
          {submission.status === "submitted" && view.canSubmit && (
            <Button variant="secondary" onClick={() => setEditing(true)}>
              Replace my work
            </Button>
          )}
          {submission.status === "submitted" && (
            <p className="text-sm text-muted-foreground">
              {submission.reviewMode === "peer" ? "Two classmates will review your project." : "Your instructor will mark it."}
            </p>
          )}
        </section>
      )}

      {showForm && (
        <HandInForm
          view={view}
          initial={submission?.current ?? null}
          onCancel={editing ? () => setEditing(false) : undefined}
          onDone={(updated) => {
            setView(updated);
            setEditing(false);
            getPeerOverview(activity._id).then(setPeer);
          }}
        />
      )}

      {!view.canSubmit && !submission && (
        <p className="text-sm text-muted-foreground">
          {view.reason === "not_open" && view.opensAt ? `This activity opens ${formatWhen(view.opensAt)}.` : "This activity is closed. The due date has passed."}
        </p>
      )}

      {peer?.participating && <PeerSection activityId={activity._id} overview={peer} rubricTitles={activity.rubric} />}
    </div>
  );
}

function GradeCard({ view }: { view: MySubmissionView }) {
  const grade = view.submission!.grade!;
  const rubric = view.activity.rubric;
  return (
    <section aria-label="Your grade" className="space-y-4 rounded-md border border-border bg-surface p-5">
      <div className="flex flex-wrap items-baseline gap-3">
        <p className="text-3xl font-semibold tabular-nums text-foreground">{grade.percent}%</p>
        <p className="text-muted-foreground">
          {grade.finalPoints} of {grade.maxPoints} marks
        </p>
        {grade.passed ? (
          <Badge tone="success" dot>
            Passed
          </Badge>
        ) : (
          <Badge tone="danger" dot>
            Below the {view.activity.passPercent}% pass mark
          </Badge>
        )}
      </div>
      {grade.penaltyPercent > 0 && (
        <p className="text-sm text-muted-foreground">
          Includes a {grade.penaltyPercent}% late penalty. Before the penalty: {grade.rawPoints} marks.
        </p>
      )}
      {grade.rubricScores.length > 0 && (
        <ul className="divide-y divide-border border-y border-border">
          {grade.rubricScores.map((score) => {
            const criterion = rubric.find((item) => item._id === String(score.criterionId));
            return (
              <li key={String(score.criterionId)} className="py-2.5">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-foreground">{criterion?.title ?? "Criterion"}</span>
                  <span className="tabular-nums text-foreground">
                    {score.points} of {criterion?.maxPoints ?? "?"}
                  </span>
                </div>
                {score.comment && <p className="mt-0.5 text-sm text-muted-foreground">{score.comment}</p>}
              </li>
            );
          })}
        </ul>
      )}
      {grade.feedback && (
        <div>
          <p className="text-sm font-medium text-foreground">Feedback</p>
          <p className="mt-1 whitespace-pre-line text-sm text-foreground">{grade.feedback}</p>
        </div>
      )}
    </section>
  );
}

function HandInForm({
  view,
  initial,
  onDone,
  onCancel,
}: {
  view: MySubmissionView;
  initial: SubmissionVersion | null;
  onDone: (view: MySubmissionView) => void;
  onCancel?: () => void;
}) {
  const showError = useErrorDialog();
  const rules = view.activity.submission;
  const [files, setFiles] = useState<SubmittedFile[]>(initial?.files ?? []);
  const [links, setLinks] = useState<SubmittedLink[]>(initial?.links?.length ? initial.links : rules.allowLinks ? [{ url: "", label: "" }] : []);
  const [text, setText] = useState(initial?.text ?? "");
  const [progress, setProgress] = useState<number | null>(null);
  const [sending, setSending] = useState(false);

  async function upload(file: File) {
    setProgress(0);
    try {
      const signed = await signSubmissionUpload(view.activity._id, file.name);
      const uploaded = await uploadSigned(file, signed, setProgress);
      setFiles((current) => [...current, { url: uploaded.url, name: uploaded.originalName, sizeBytes: uploaded.bytes, format: uploaded.format ?? undefined }]);
    } catch (error) {
      showError({ title: "The file didn't upload", error });
    } finally {
      setProgress(null);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    try {
      const updated = await submitWork(view.activity._id, {
        files,
        links: links.filter((link) => link.url.trim()).map((link) => ({ url: link.url.trim(), label: link.label.trim() })),
        text: text.trim(),
      });
      toast.success("Your work is handed in");
      onDone(updated);
    } catch (error) {
      showError({ title: "Your work wasn't handed in", error });
    } finally {
      setSending(false);
    }
  }

  const hasSomething = files.length > 0 || links.some((link) => link.url.trim()) || text.trim().length > 0;
  const accept = rules.acceptedFormats.length ? rules.acceptedFormats.map((format) => `.${format}`).join(",") : undefined;

  return (
    <form onSubmit={submit} className="space-y-6 rounded-md border border-border bg-surface p-5">
      <h2 className="text-base font-semibold text-foreground">{initial ? "Hand in again" : "Hand in your work"}</h2>

      {view.latePenaltyIfNow > 0 && (
        <Alert tone="warning">The due date has passed. Handing in now takes {view.latePenaltyIfNow}% off your mark.</Alert>
      )}

      {rules.allowFiles && (
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-foreground">Files</legend>
          {rules.acceptedFormats.length > 0 && (
            <p className="text-xs text-muted-foreground">Accepted: {rules.acceptedFormats.map((format) => format.toUpperCase()).join(", ")}</p>
          )}
          {files.length > 0 && (
            <ul className="divide-y divide-border rounded-md border border-border">
              {files.map((file) => (
                <li key={file.url} className="flex items-center justify-between gap-3 px-3 py-2">
                  <span className="min-w-0">
                    <span className="block truncate text-sm text-foreground">{file.name}</span>
                    {file.sizeBytes ? <span className="block text-xs text-muted-foreground">{formatBytes(file.sizeBytes)}</span> : null}
                  </span>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setFiles((current) => current.filter((item) => item.url !== file.url))}>
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {progress !== null ? (
            <UploadProgress percent={progress} />
          ) : (
            files.length < rules.maxFiles && <FilePickButton label={files.length ? "Add another file" : "Choose a file"} accept={accept} onPick={upload} />
          )}
        </fieldset>
      )}

      {rules.allowLinks && (
        <fieldset className="space-y-2">
          <legend className="mb-1 text-sm font-medium text-foreground">Links</legend>
          <p className="text-xs text-muted-foreground">GitHub repository, Colab notebook, or a demo video on YouTube or Google Drive.</p>
          {links.map((link, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-[1fr_10rem_auto]">
              <Input
                type="url"
                aria-label="Link"
                placeholder="https://github.com/you/project"
                value={link.url}
                onChange={(event) => setLinks((current) => current.map((item, position) => (position === index ? { ...item, url: event.target.value } : item)))}
              />
              <Input
                aria-label="What it is"
                placeholder="What it is (optional)"
                value={link.label}
                onChange={(event) => setLinks((current) => current.map((item, position) => (position === index ? { ...item, label: event.target.value } : item)))}
              />
              <Button type="button" size="sm" variant="ghost" onClick={() => setLinks((current) => current.filter((_, position) => position !== index))}>
                Remove
              </Button>
            </div>
          ))}
          {links.length < 10 && (
            <Button type="button" size="sm" variant="ghost" onClick={() => setLinks((current) => [...current, { url: "", label: "" }])}>
              Add a link
            </Button>
          )}
        </fieldset>
      )}

      {rules.allowText && (
        <div className="space-y-1.5">
          <label htmlFor="work-text" className="text-sm font-medium text-foreground">
            Written answer
          </label>
          <TextArea id="work-text" rows={8} value={text} onChange={(event) => setText(event.target.value)} />
          <p className="text-xs text-muted-foreground">You can use Markdown for headings, lists and code.</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={sending} disabled={!hasSomething || progress !== null}>
          {initial ? "Hand in again" : "Hand in"}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Keep what I handed in
          </Button>
        )}
      </div>
    </form>
  );
}

function PeerSection({
  activityId,
  overview,
  rubricTitles,
}: {
  activityId: string;
  overview: PeerOverview;
  rubricTitles: MySubmissionView["activity"]["rubric"];
}) {
  const router = useRouter();
  const showError = useErrorDialog();
  const [asking, setAsking] = useState(false);

  async function ask() {
    setAsking(true);
    try {
      const result = await requestPeerTask(activityId);
      if (result.taskId) router.push(`/activities/${activityId}/review/${result.taskId}`);
      else toast.info(result.message ?? "No projects need reviewing right now.");
    } catch (error) {
      showError({ title: "No project could be assigned", error });
    } finally {
      setAsking(false);
    }
  }

  const done = Math.min(overview.completedByMe, overview.required);
  return (
    <section aria-label="Peer review" className="space-y-5 border-t border-border pt-8">
      <div>
        <h2 className="text-base font-semibold text-foreground">Peer review</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Self-paced projects are reviewed by classmates. Review {overview.required} projects so everyone gets feedback.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-foreground">
          Reviews you&apos;ve done: <span className="font-medium tabular-nums">{done} of {overview.required}</span>
          {overview.completedByMe > overview.required ? ` (plus ${overview.completedByMe - overview.required} extra, thank you)` : ""}
        </p>
        {overview.openTaskId ? (
          <Button onClick={() => router.push(`/activities/${activityId}/review/${overview.openTaskId}`)}>Continue your review</Button>
        ) : overview.canReviewMore ? (
          <Button variant={done >= overview.required ? "secondary" : "primary"} loading={asking} onClick={ask}>
            Review a classmate&apos;s project
          </Button>
        ) : null}
      </div>
      {overview.openTaskExpiresAt && <p className="text-xs text-muted-foreground">Finish it by {formatWhen(overview.openTaskExpiresAt)}.</p>}

      {overview.peerFallback && <Alert tone="info">Peer review is taking longer than usual, so an instructor will mark your project.</Alert>}

      {overview.received.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Reviews of your project</h3>
          <ol className="space-y-3">
            {overview.received.map((review, index) => (
              <li key={index} className="rounded-md border border-border bg-surface p-4">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="font-medium text-foreground">Classmate {index + 1}</span>
                  {review.points !== null && <span className="tabular-nums text-foreground">{review.points} marks</span>}
                </div>
                {review.rubricScores.length > 0 && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {review.rubricScores
                      .map((score) => `${rubricTitles.find((item) => item._id === String(score.criterionId))?.title ?? "Criterion"} ${score.points}`)
                      .join(", ")}
                  </p>
                )}
                <p className="mt-2 whitespace-pre-line text-sm text-foreground">{review.comment}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
