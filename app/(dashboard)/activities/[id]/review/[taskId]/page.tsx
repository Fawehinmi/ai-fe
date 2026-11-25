"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Alert, Button, Card, ErrorState, Input, PageLoader, useErrorDialog } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { TextArea } from "@/components/ui/TextArea";
import { emptyRubricValues, RubricScorer, rubricComplete, rubricScores, rubricTotal, type RubricValues } from "@/components/grading/RubricScorer";
import { Markdown } from "@/components/learn/Markdown";
import { WorkView } from "@/components/learn/activity/WorkView";
import { formatWhen } from "@/lib/api/learner-activities";
import { completePeerTask, getPeerTask, type PeerTaskView } from "@/lib/api/learner-submissions";

const MIN_COMMENT = 20;

export default function PeerReviewPage() {
  const { id, taskId } = useParams<{ id: string; taskId: string }>();
  const router = useRouter();
  const showError = useErrorDialog();
  const [view, setView] = useState<PeerTaskView | null>(null);
  const [failed, setFailed] = useState(false);
  const [values, setValues] = useState<RubricValues>({});
  const [points, setPoints] = useState("");
  const [comment, setComment] = useState("");
  const [showBrief, setShowBrief] = useState(false);
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getPeerTask(taskId);
      setView(data);
      setValues(emptyRubricValues(data.activity.rubric, data.task.rubricScores.map((score) => ({ ...score, criterionId: String(score.criterionId) }))));
      setPoints(data.task.points !== null ? String(data.task.points) : "");
      setComment(data.task.comment);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [taskId]);

  useEffect(() => {
    load();
  }, [load]);

  const back = (
    <Link href={`/activities/${id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Back to the project
    </Link>
  );

  if (failed) {
    return (
      <>
        {back}
        <Card>
          <ErrorState title="This review didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!view) return <PageLoader />;

  const { activity, task } = view;
  const hasRubric = activity.rubric.length > 0;
  const closed = task.status !== "assigned" || new Date(task.expiresAt) < new Date();
  const ready = comment.trim().length >= MIN_COMMENT && (hasRubric ? rubricComplete(activity.rubric, values) : points !== "" && Number(points) <= activity.maxPoints);

  async function submit() {
    setSending(true);
    try {
      await completePeerTask(taskId, {
        ...(hasRubric ? { rubricScores: rubricScores(activity.rubric, values) } : { points: Number(points) }),
        comment: comment.trim(),
      });
      toast.success("Thank you. Your review is handed in.");
      router.push(`/activities/${id}`);
    } catch (error) {
      showError({ title: "Your review wasn't handed in", error });
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      {back}
      <header className="mb-6">
        <p className="text-sm text-muted-foreground">Peer review</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{activity.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {task.status === "completed"
            ? "You've handed in this review."
            : task.status === "expired"
              ? "This review task expired."
              : `Finish by ${formatWhen(task.expiresAt)}. The author won't see your name.`}
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <section aria-label="The project" className="space-y-4">
          <h2 className="text-base font-semibold text-foreground">The project</h2>
          <WorkView {...view.work} />
          <Button size="sm" variant="ghost" onClick={() => setShowBrief((value) => !value)}>
            {showBrief ? "Hide the brief" : "Show the project brief"}
          </Button>
          {showBrief && activity.instructions.trim() && (
            <div className="rounded-md border border-border p-4">
              <Markdown source={activity.instructions} />
            </div>
          )}
        </section>

        <aside aria-label="Your review" className="space-y-5 rounded-md border border-border bg-surface p-5 lg:sticky lg:top-20">
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-semibold text-foreground">Your review</h2>
            <span className="text-sm tabular-nums text-muted-foreground">
              {hasRubric ? rubricTotal(activity.rubric, values) : Number(points) || 0} of {activity.maxPoints}
            </span>
          </div>

          {hasRubric ? (
            <RubricScorer rubric={activity.rubric} values={values} onChange={setValues} disabled={closed} />
          ) : (
            <label className="flex items-center justify-between gap-3 text-sm">
              <span className="text-foreground">Marks</span>
              <Input
                type="number"
                min={0}
                max={activity.maxPoints}
                className="w-24 text-right tabular-nums"
                disabled={closed}
                value={points}
                onChange={(event) => setPoints(event.target.value)}
              />
            </label>
          )}

          <div className="space-y-1.5">
            <label htmlFor="review-comment" className="text-sm font-medium text-foreground">
              Feedback for your classmate
            </label>
            <TextArea
              id="review-comment"
              rows={6}
              disabled={closed}
              placeholder="What works well, and one thing that would make it better."
              value={comment}
              onChange={(event) => setComment(event.target.value)}
            />
            {!closed && comment.trim().length < MIN_COMMENT && (
              <p className="text-xs text-muted-foreground">A sentence or two, at least {MIN_COMMENT} characters.</p>
            )}
          </div>

          {closed ? (
            <Alert tone="info">{task.status === "completed" ? "This review is done." : "This task expired. Ask for another project on the activity page."}</Alert>
          ) : (
            <Button fullWidth loading={sending} disabled={!ready} onClick={submit}>
              Hand in my review
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
}
