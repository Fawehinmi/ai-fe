"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Button, Card, ErrorState, Input, PageLoader, useErrorDialog } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { TextArea } from "@/components/ui/TextArea";
import { AttemptReview } from "@/components/learn/activity/AttemptReview";
import { QUESTION_KIND_LABELS } from "@/lib/api/activities";
import { getAttempt, saveAnswers, submitAttempt, type AnswerValue, type AttemptQuestion, type AttemptView } from "@/lib/api/learner-activities";
import { cn } from "@/lib/utils";

type SaveState = "saved" | "saving" | "unsaved" | "error";

function isAnswered(value: AnswerValue | undefined): boolean {
  if (value === null || value === undefined) return false;
  return Array.isArray(value) ? value.length > 0 : value.trim().length > 0;
}

function clock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}` : `${minutes}:${String(rest).padStart(2, "0")}`;
}

export default function AttemptPage() {
  const { id, attemptId } = useParams<{ id: string; attemptId: string }>();
  const showError = useErrorDialog();

  const [view, setView] = useState<AttemptView | null>(null);
  const [failed, setFailed] = useState(false);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [index, setIndex] = useState(0);
  const [reviewing, setReviewing] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [submitting, setSubmitting] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const answersRef = useRef(answers);
  const dirty = useRef(false);
  const endAt = useRef<number | null>(null);
  const finishing = useRef(false);

  const inProgress = view?.attempt.status === "in_progress";

  const load = useCallback(async () => {
    try {
      const data = await getAttempt(attemptId);
      setView(data);
      if (data.attempt.status === "in_progress") {
        const initial = Object.fromEntries(data.questions.map((question) => [question._id, question.answer]));
        setAnswers(initial);
        answersRef.current = initial;
        endAt.current = data.remainingSeconds !== null ? Date.now() + data.remainingSeconds * 1000 : null;
      }
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [attemptId]);

  useEffect(() => {
    load();
  }, [load]);

  const save = useCallback(async () => {
    if (!dirty.current || finishing.current) return;
    dirty.current = false;
    setSaveState("saving");
    try {
      const result = await saveAnswers(attemptId, answersRef.current);
      if (result.remainingSeconds !== null) endAt.current = Date.now() + result.remainingSeconds * 1000;
      setSaveState(dirty.current ? "unsaved" : "saved");
    } catch {
      dirty.current = true;
      setSaveState("error");
      // The server may have handed the attempt in because time ran out
      const latest = await getAttempt(attemptId).catch(() => null);
      if (latest && latest.attempt.status !== "in_progress") setView(latest);
    }
  }, [attemptId]);

  const finish = useCallback(
    async (auto: boolean) => {
      if (finishing.current) return;
      finishing.current = true;
      setSubmitting(true);
      try {
        const result = await submitAttempt(attemptId, answersRef.current);
        dirty.current = false;
        setView(result);
        window.scrollTo({ top: 0 });
      } catch (error) {
        finishing.current = false;
        if (!auto) showError({ title: "Your answers weren't handed in", error });
        const latest = await getAttempt(attemptId).catch(() => null);
        if (latest && latest.attempt.status !== "in_progress") setView(latest);
      } finally {
        setSubmitting(false);
      }
    },
    [attemptId, showError]
  );

  // Save shortly after each change, and every 20 seconds
  useEffect(() => {
    if (!inProgress || !dirty.current) return;
    const timer = setTimeout(save, 2000);
    return () => clearTimeout(timer);
  }, [answers, inProgress, save]);

  useEffect(() => {
    if (!inProgress) return;
    const timer = setInterval(save, 20_000);
    return () => clearInterval(timer);
  }, [inProgress, save]);

  // The clock, and handing in when time runs out
  useEffect(() => {
    if (!inProgress) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (endAt.current !== null && Date.now() >= endAt.current) finish(true);
    }, 1000);
    return () => clearInterval(timer);
  }, [inProgress, finish]);

  useEffect(() => {
    if (!inProgress) return;
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [inProgress]);

  function answer(questionId: string, value: AnswerValue) {
    const next = { ...answersRef.current, [questionId]: value };
    answersRef.current = next;
    dirty.current = true;
    setSaveState("unsaved");
    setAnswers(next);
  }

  const back = (
    <Link href={`/activities/${id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Back to the activity
    </Link>
  );

  if (failed) {
    return (
      <>
        {back}
        <Card>
          <ErrorState title="This attempt didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!view) return <PageLoader />;

  if (!inProgress) {
    return (
      <div className="mx-auto max-w-3xl">
        {back}
        <h1 className="mb-6 text-2xl font-semibold tracking-tight text-foreground">
          {view.activity.title}, attempt {view.attempt.attemptNumber}
        </h1>
        <AttemptReview view={view} />
      </div>
    );
  }

  const questions = view.questions;
  const question = questions[index];
  const answeredCount = questions.filter((item) => isAnswered(answers[item._id])).length;
  const remaining = endAt.current !== null ? Math.max(0, (endAt.current - now) / 1000) : null;
  const unanswered = questions.map((item, position) => ({ item, position })).filter(({ item }) => !isAnswered(answers[item._id]));

  return (
    <div className="mx-auto max-w-5xl">
      <div className="sticky top-16 z-20 -mx-4 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{view.activity.title}</p>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {answeredCount} of {questions.length} answered.{" "}
            {saveState === "saving" ? "Saving" : saveState === "unsaved" ? "Unsaved changes" : saveState === "error" ? "Couldn't save, retrying" : "Saved"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {remaining !== null && (
            <p
              role="timer"
              aria-label="Time left"
              className={cn(
                "rounded-md px-3 py-1.5 text-lg font-semibold tabular-nums",
                remaining <= 60 ? "bg-danger-soft text-danger" : remaining <= 300 ? "bg-warning-soft text-warning" : "text-foreground"
              )}
            >
              {clock(remaining)}
            </p>
          )}
          <Button variant={reviewing ? "secondary" : "primary"} onClick={() => setReviewing((value) => !value)}>
            {reviewing ? "Back to the questions" : "Review and hand in"}
          </Button>
        </div>
      </div>

      {reviewing ? (
        <div className="mx-auto max-w-2xl space-y-6">
          <h2 className="text-xl font-semibold text-foreground">Ready to hand in?</h2>
          {unanswered.length ? (
            <Alert tone="warning">
              {unanswered.length} question{unanswered.length === 1 ? " is" : "s are"} unanswered:{" "}
              {unanswered.map(({ position }, order) => (
                <span key={position}>
                  {order > 0 ? ", " : ""}
                  <button
                    type="button"
                    className="font-medium underline"
                    onClick={() => {
                      setIndex(position);
                      setReviewing(false);
                    }}
                  >
                    {position + 1}
                  </button>
                </span>
              ))}
              .
            </Alert>
          ) : (
            <p className="text-muted-foreground">You&apos;ve answered every question.</p>
          )}
          <p className="text-sm text-muted-foreground">Once you hand in, you can&apos;t change your answers.</p>
          <Button loading={submitting} onClick={() => finish(false)}>
            Hand in my answers
          </Button>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_14rem]">
          <section aria-label={`Question ${index + 1}`} className="min-w-0">
            <p className="text-sm text-muted-foreground">
              Question {index + 1} of {questions.length}, {QUESTION_KIND_LABELS[question.type].toLowerCase()}, {question.points} mark
              {question.points === 1 ? "" : "s"}
            </p>
            <p className="mt-3 whitespace-pre-line text-lg leading-relaxed text-foreground">{question.text}</p>
            <div className="mt-6">
              <QuestionInput key={question._id} question={question} value={answers[question._id] ?? null} onChange={(value) => answer(question._id, value)} />
            </div>
            <div className="mt-8 flex justify-between gap-3">
              <Button variant="ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}>
                Previous
              </Button>
              {index < questions.length - 1 ? (
                <Button variant="secondary" onClick={() => setIndex(index + 1)}>
                  Next question
                </Button>
              ) : (
                <Button onClick={() => setReviewing(true)}>Review and hand in</Button>
              )}
            </div>
          </section>

          <nav aria-label="Questions" className="lg:sticky lg:top-36 lg:self-start">
            <p className="mb-2 text-xs font-medium text-muted-foreground">Questions</p>
            <ol className="grid grid-cols-8 gap-1.5 lg:grid-cols-5">
              {questions.map((item, position) => {
                const done = isAnswered(answers[item._id]);
                return (
                  <li key={item._id}>
                    <button
                      type="button"
                      onClick={() => setIndex(position)}
                      aria-current={position === index ? "step" : undefined}
                      aria-label={`Question ${position + 1}${done ? ", answered" : ""}`}
                      className={cn(
                        "flex size-9 items-center justify-center rounded-md border text-sm tabular-nums transition-colors",
                        done ? "border-primary bg-primary-soft text-primary" : "border-border text-muted-foreground hover:border-border-strong",
                        position === index && "ring-2 ring-primary/40"
                      )}
                    >
                      {position + 1}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      )}
    </div>
  );
}

function QuestionInput({ question, value, onChange }: { question: AttemptQuestion; value: AnswerValue; onChange: (value: AnswerValue) => void }) {
  if (question.type === "single_choice" || question.type === "true_false" || question.type === "multiple_choice") {
    const multiple = question.type === "multiple_choice";
    const picked = new Set(Array.isArray(value) ? value : value ? [value] : []);
    return (
      <fieldset className="space-y-2">
        <legend className="sr-only">Answer</legend>
        {multiple && <p className="mb-2 text-sm text-muted-foreground">Choose every answer that applies.</p>}
        {question.options.map((option) => (
          <label
            key={option.id}
            className="flex cursor-pointer items-start gap-3 rounded-md border border-border bg-surface p-3.5 hover:border-border-strong has-checked:border-primary has-checked:bg-primary-soft"
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={question._id}
              className="mt-0.5 size-4 shrink-0"
              checked={picked.has(option.id)}
              onChange={() => {
                if (!multiple) return onChange(option.id);
                const next = new Set(picked);
                if (next.has(option.id)) next.delete(option.id);
                else next.add(option.id);
                onChange([...next]);
              }}
            />
            <span className="text-foreground">{option.text}</span>
          </label>
        ))}
      </fieldset>
    );
  }

  const text = typeof value === "string" ? value : "";
  if (question.type === "long_answer") {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return (
      <div className="space-y-1.5">
        <TextArea aria-label="Your answer" rows={12} value={text} onChange={(event) => onChange(event.target.value)} />
        <p className="text-xs text-muted-foreground">{words} word{words === 1 ? "" : "s"}</p>
      </div>
    );
  }
  if (question.type === "short_answer") {
    return <TextArea aria-label="Your answer" rows={3} value={text} onChange={(event) => onChange(event.target.value)} />;
  }
  return <Input aria-label="Your answer" placeholder="Type your answer" value={text} onChange={(event) => onChange(event.target.value)} />;
}
