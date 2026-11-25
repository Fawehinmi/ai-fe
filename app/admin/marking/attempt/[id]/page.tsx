"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge, Button, Card, ErrorState, Input, PageLoader, useErrorDialog } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { QueueNav, useQueueNeighbours } from "@/components/grading/QueueNav";
import { QUESTION_KIND_LABELS } from "@/lib/api/activities";
import { getStaffAttempt, learnerName, markAttempt, type StaffAttemptQuestion, type StaffAttemptView } from "@/lib/api/grading";
import { formatWhen } from "@/lib/api/learner-activities";
import { cn } from "@/lib/utils";

type Marks = Record<string, { points: string; feedback: string }>;

function answerText(question: StaffAttemptQuestion): string {
  const value = question.answer;
  if (value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) return "No answer";
  if (question.options.length) {
    const ids = Array.isArray(value) ? value : [value];
    return ids.map((id) => question.options.find((option) => option.id === id)?.text ?? id).join(", ");
  }
  return Array.isArray(value) ? value.join(", ") : value;
}

function startingMarks(view: StaffAttemptView): Marks {
  return Object.fromEntries(
    view.questions.map((question) => [
      question._id,
      { points: question.manualPoints ?? question.autoPoints ?? null ? String(question.manualPoints ?? question.autoPoints) : "", feedback: question.feedback },
    ])
  );
}

export default function MarkAttemptPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const showError = useErrorDialog();
  const { next } = useQueueNeighbours(id);
  const [view, setView] = useState<StaffAttemptView | null>(null);
  const [failed, setFailed] = useState(false);
  const [marks, setMarks] = useState<Marks>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getStaffAttempt(id);
      setView(data);
      setMarks(startingMarks(data));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [id]);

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
          <ErrorState title="This attempt didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!view) return <PageLoader />;

  const original = startingMarks(view);
  const changed = view.questions.filter(
    (question) => marks[question._id]?.points !== original[question._id]?.points || marks[question._id]?.feedback !== original[question._id]?.feedback
  );
  const stillWaiting = view.questions.filter((question) => (marks[question._id]?.points ?? "") === "").length;
  const invalid = view.questions.some((question) => {
    const raw = marks[question._id]?.points ?? "";
    return raw !== "" && (Number(raw) < 0 || Number(raw) > question.points || Number.isNaN(Number(raw)));
  });
  const total = view.questions.reduce((sum, question) => sum + (Number(marks[question._id]?.points) || 0), 0);

  async function save() {
    setSaving(true);
    try {
      await markAttempt(
        id,
        changed
          .filter((question) => (marks[question._id]?.points ?? "") !== "")
          .map((question) => ({ questionId: question._id, points: Number(marks[question._id].points), feedback: marks[question._id].feedback.trim() }))
      );
      toast.success(stillWaiting ? "Marks saved" : "Marking finished");
      if (!stillWaiting && next) router.push(next);
      else load();
    } catch (error) {
      showError({ title: "The marks weren't saved", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {back}
        <QueueNav id={id} />
      </div>
      <header className="mb-6">
        <p className="text-sm text-muted-foreground">Written answers</p>
        <h1 className="mt-1 text-xl font-semibold text-foreground sm:text-2xl">
          {learnerName(view.learner)}
          <span className="font-normal text-muted-foreground">
            , {view.activity.title}, attempt {view.attempt.attemptNumber}
          </span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {view.attempt.submittedAt ? `Handed in ${formatWhen(view.attempt.submittedAt)}. ` : ""}
          Running total {Math.round(total * 100) / 100} of {view.activity.maxPoints}.
        </p>
      </header>

      <ol className="space-y-4">
        {view.questions.map((question, index) => {
          const value = marks[question._id] ?? { points: "", feedback: "" };
          const waiting = question.needsMarking;
          return (
            <li key={question._id} className={cn("rounded-md border bg-surface p-4", waiting ? "border-primary" : "border-border")}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  Question {index + 1}, {QUESTION_KIND_LABELS[question.type]}, {question.points} mark{question.points === 1 ? "" : "s"}
                </p>
                {waiting ? <Badge tone="primary">Needs marking</Badge> : question.autoPoints !== null ? <Badge>Marked automatically</Badge> : null}
              </div>
              <p className="mt-1 whitespace-pre-line text-foreground">{question.text}</p>
              <div className="mt-3 rounded-md bg-muted px-3 py-2">
                <p className="text-xs text-muted-foreground">Answer</p>
                <p className="mt-0.5 whitespace-pre-line text-sm text-foreground">{answerText(question)}</p>
              </div>
              {question.options.some((option) => option.isCorrect) && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Correct:{" "}
                  <span className="text-success">
                    {question.options
                      .filter((option) => option.isCorrect)
                      .map((option) => option.text)
                      .join(", ")}
                  </span>
                </p>
              )}
              {question.acceptedAnswers.length > 0 && <p className="mt-2 text-sm text-muted-foreground">Accepted: {question.acceptedAnswers.join(", ")}</p>}
              {question.keywords.length > 0 && <p className="mt-1 text-sm text-muted-foreground">Keywords: {question.keywords.join(", ")}</p>}
              <div className="mt-3 grid gap-2 sm:grid-cols-[8rem_1fr]">
                <Input
                  type="number"
                  min={0}
                  max={question.points}
                  step="0.5"
                  aria-label={`Marks for question ${index + 1}`}
                  placeholder={`of ${question.points}`}
                  className="tabular-nums"
                  value={value.points}
                  onChange={(event) => setMarks((current) => ({ ...current, [question._id]: { ...value, points: event.target.value } }))}
                />
                <Input
                  aria-label={`Feedback for question ${index + 1}`}
                  placeholder="Feedback (optional)"
                  value={value.feedback}
                  onChange={(event) => setMarks((current) => ({ ...current, [question._id]: { ...value, feedback: event.target.value } }))}
                />
              </div>
            </li>
          );
        })}
      </ol>

      <div className="sticky bottom-0 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/95 py-4 backdrop-blur">
        <p className="text-sm text-muted-foreground">
          {stillWaiting ? `${stillWaiting} question${stillWaiting === 1 ? "" : "s"} still to mark` : "Every question has a mark"}
        </p>
        <Button loading={saving} disabled={!changed.length || invalid} onClick={save}>
          {stillWaiting ? "Save marks" : next ? "Finish and next" : "Finish marking"}
        </Button>
      </div>
    </>
  );
}
