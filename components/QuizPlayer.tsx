"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Alert, Badge, Button, Card, ErrorState, Input, Progress, Spinner, useErrorDialog } from "@/components/ui";
import { CheckCircle, ChevronLeft, Info, ListChecks, RefreshCw, XCircle } from "@/components/ui/icons";
import {
  getQuizAttempts,
  getStudentQuiz,
  submitQuiz,
  type QuizAttempt,
  type QuizAttemptResult,
  type QuizData,
  type QuizQuestion,
} from "@/lib/api/quiz";
import { cn, formatDate, plural } from "@/lib/utils";

type Phase = "loading" | "error" | "intro" | "taking" | "results" | "passed" | "empty" | "unavailable";

interface QuizPlayerProps {
  assessmentId: string;
  /** Called when the lesson no longer needs to wait for this quiz */
  onPassed?: () => void;
}

function answerLabel(question: QuizQuestion | undefined, value: string) {
  if (!value) return "No answer";
  if (question?.questionType === "true_false") return value === "true" ? "True" : value === "false" ? "False" : value;
  return question?.options?.find((option) => option.id === value)?.text ?? value;
}

export default function QuizPlayer({ assessmentId, onPassed }: QuizPlayerProps) {
  const showError = useErrorDialog();

  // Keep the latest callback without reloading the quiz every time the parent re-renders.
  const onPassedRef = useRef(onPassed);
  useEffect(() => {
    onPassedRef.current = onPassed;
  });

  const [phase, setPhase] = useState<Phase>("loading");
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showMissing, setShowMissing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const load = useCallback(async () => {
    setPhase("loading");
    try {
      const [quizData, attemptList] = await Promise.all([getStudentQuiz(assessmentId), getQuizAttempts(assessmentId)]);
      const history = attemptList ?? [];
      if (!quizData) {
        onPassedRef.current?.();
        setPhase("unavailable");
        return;
      }
      setQuiz(quizData);
      setAttempts(history);
      if (!quizData.questions || quizData.questions.length === 0) {
        onPassedRef.current?.();
        setPhase("empty");
        return;
      }
      if (!quizData.isRequired) onPassedRef.current?.();
      if (history.some((attempt) => attempt.passed)) {
        onPassedRef.current?.();
        setPhase("passed");
        return;
      }
      setPhase("intro");
    } catch {
      setPhase("error");
    }
  }, [assessmentId]);

  useEffect(() => {
    load();
  }, [load]);

  function start() {
    setAnswers({});
    setIndex(0);
    setShowMissing(false);
    setResult(null);
    setShowHistory(false);
    setPhase("taking");
  }

  async function submit() {
    if (!quiz) return;
    const firstMissing = quiz.questions.findIndex((question) => !(answers[question._id] ?? "").trim());
    if (firstMissing !== -1) {
      setShowMissing(true);
      setIndex(firstMissing);
      return;
    }
    setSubmitting(true);
    try {
      const response = await submitQuiz(assessmentId, {
        answers: quiz.questions.map((question) => ({ questionId: question._id, answer: answers[question._id] ?? "" })),
      });
      setResult(response);
      setAttempts(await getQuizAttempts(assessmentId));
      setPhase("results");
      if (response.passed) {
        toast.success("Quiz passed");
        onPassedRef.current?.();
      }
    } catch (error) {
      showError({ title: "Your answers weren't submitted", error, actionLabel: "Try again", onAction: submit });
    } finally {
      setSubmitting(false);
    }
  }

  if (phase === "unavailable") return null;

  if (phase === "loading") {
    return (
      <Card className="flex items-center gap-3 text-sm text-muted-foreground">
        <Spinner className="text-primary" />
        Loading the quiz
      </Card>
    );
  }

  if (phase === "error") {
    return (
      <Card>
        <ErrorState title="The quiz didn't load" onRetry={load} />
      </Card>
    );
  }

  if (phase === "empty") {
    return (
      <Alert tone="info" title="No quiz questions yet">
        You can complete this lesson without a quiz.
      </Alert>
    );
  }

  if (!quiz) return null;
  const title = quiz.title || "Lesson quiz";
  const total = quiz.questions.length;

  if (phase === "passed") {
    const best = attempts.reduce((highest, attempt) => Math.max(highest, attempt.percentage), 0);
    return (
      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-success-soft text-success">
          <CheckCircle className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-foreground">Quiz passed</h2>
          <p className="text-sm text-muted-foreground">
            Best score {best}%. Pass mark {quiz.passMark}%.
          </p>
        </div>
        <Button variant="secondary" icon={<RefreshCw />} onClick={start}>
          Retake quiz
        </Button>
      </Card>
    );
  }

  if (phase === "intro") {
    return (
      <Card>
        <div className="flex items-start gap-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
            <ListChecks className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold text-foreground">{title}</h2>
              <Badge tone={quiz.isRequired ? "warning" : "neutral"}>{quiz.isRequired ? "Required" : "Optional"}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{quiz.instructions || "Check your understanding of this lesson."}</p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <li>{plural(total, "question")}</li>
              <li>Pass mark {quiz.passMark}%</li>
              {attempts.length > 0 && <li>{plural(attempts.length, "attempt")} so far</li>}
            </ul>
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <Button onClick={start}>Start quiz</Button>
        </div>
      </Card>
    );
  }

  if (phase === "taking") {
    const question = quiz.questions[index] ?? quiz.questions[0];
    const isAnswered = (id: string) => (answers[id] ?? "").trim() !== "";
    const answered = quiz.questions.filter((item) => isAnswered(item._id)).length;
    const unanswered = total - answered;

    return (
      <Card padding="none">
        <div className="border-b border-border p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-foreground">{title}</h2>
            <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
              Question {index + 1} of {total}
            </span>
          </div>
          <Progress value={(answered / total) * 100} label="Questions answered" className="mt-3" />
          <nav aria-label="Questions" className="mt-3 flex flex-wrap gap-1.5">
            {quiz.questions.map((item, itemIndex) => (
              <button
                key={item._id}
                type="button"
                onClick={() => setIndex(itemIndex)}
                aria-current={itemIndex === index ? "step" : undefined}
                aria-label={`Question ${itemIndex + 1}${isAnswered(item._id) ? ", answered" : ""}`}
                className={cn(
                  "grid size-8 place-items-center rounded-md text-xs font-semibold tabular-nums transition-colors",
                  itemIndex === index
                    ? "bg-primary text-primary-foreground"
                    : isAnswered(item._id)
                      ? "bg-primary-soft text-primary"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                {itemIndex + 1}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-5">
          {index === 0 && quiz.instructions && <p className="mb-4 text-sm text-muted-foreground">{quiz.instructions}</p>}
          <QuestionInput
            question={question}
            value={answers[question._id] ?? ""}
            onChange={(value) => setAnswers((current) => ({ ...current, [question._id]: value }))}
          />
          {showMissing && unanswered > 0 && (
            <Alert tone="warning" className="mt-4">
              Answer every question before you submit.{" "}
              {unanswered === 1 ? "1 question still needs an answer." : `${unanswered} questions still need an answer.`}
            </Alert>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border p-4">
          <Button variant="secondary" icon={<ChevronLeft />} disabled={index === 0} onClick={() => setIndex((value) => value - 1)}>
            Previous
          </Button>
          {index < total - 1 ? (
            <Button onClick={() => setIndex((value) => value + 1)}>Next question</Button>
          ) : (
            <Button loading={submitting} onClick={submit}>
              Submit answers
            </Button>
          )}
        </div>
      </Card>
    );
  }

  if (phase === "results" && result) {
    return (
      <Card padding="none" className="overflow-hidden">
        <div
          className={cn(
            "flex items-center gap-4 border-b p-5",
            result.passed ? "border-success/25 bg-success-soft" : "border-warning/30 bg-warning-soft"
          )}
        >
          <span className={cn("text-2xl font-semibold tabular-nums", result.passed ? "text-success" : "text-warning")}>{result.percentage}%</span>
          <div>
            <h2 className="font-semibold text-foreground">{result.passed ? "You passed" : "Not passed yet"}</h2>
            <p className="text-sm text-muted-foreground">
              {result.score} of {result.total} correct. Pass mark {result.passMark}%.
            </p>
          </div>
        </div>

        <ol className="divide-y divide-border">
          {result.answers.map((answer, answerIndex) => {
            const question = quiz.questions.find((item) => item._id === answer.questionId);
            return (
              <li key={answer.questionId} className="flex gap-3 p-5">
                {answer.correct ? (
                  <CheckCircle className="mt-0.5 size-5 text-success" />
                ) : (
                  <XCircle className="mt-0.5 size-5 text-danger" />
                )}
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium text-foreground">
                    {answerIndex + 1}. {question?.questionText ?? "Question"}
                  </p>
                  {!answer.correct && (
                    <dl className="mt-2 space-y-1">
                      <div className="flex flex-wrap gap-x-2">
                        <dt className="text-muted-foreground">Your answer:</dt>
                        <dd className="text-foreground">{answerLabel(question, answer.yourAnswer)}</dd>
                      </div>
                      <div className="flex flex-wrap gap-x-2">
                        <dt className="text-muted-foreground">Correct answer:</dt>
                        <dd className="font-medium text-success">{answerLabel(question, answer.correctAnswer)}</dd>
                      </div>
                    </dl>
                  )}
                  {answer.explanation && (
                    <p className="mt-3 flex gap-2 rounded-md bg-muted p-3 text-muted-foreground">
                      <Info className="mt-0.5" />
                      {answer.explanation}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4">
          {attempts.length > 0 ? (
            <Button variant="ghost" size="sm" aria-expanded={showHistory} onClick={() => setShowHistory((value) => !value)}>
              {showHistory ? "Hide attempt history" : `Show attempt history (${attempts.length})`}
            </Button>
          ) : (
            <span />
          )}
          <Button variant={result.passed ? "secondary" : "primary"} icon={<RefreshCw />} onClick={start}>
            {result.passed ? "Retake quiz" : "Try again"}
          </Button>
        </div>

        {showHistory && (
          <ul className="divide-y divide-border border-t border-border">
            {attempts.map((attempt, attemptIndex) => (
              <li key={attempt._id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <span className="text-muted-foreground">
                  Attempt {attempts.length - attemptIndex}
                  {attempt.submittedAt && <span className="ml-2 text-xs">{formatDate(attempt.submittedAt)}</span>}
                </span>
                <span className="flex items-center gap-3">
                  <span className="font-semibold tabular-nums text-foreground">{attempt.percentage}%</span>
                  <Badge tone={attempt.passed ? "success" : "warning"} dot>
                    {attempt.passed ? "Passed" : "Not passed"}
                  </Badge>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    );
  }

  return null;
}

function QuestionInput({ question, value, onChange }: { question: QuizQuestion; value: string; onChange: (value: string) => void }) {
  if (question.questionType === "fill_in_the_gap") {
    const inputId = `quiz-${question._id}`;
    return (
      <div>
        <label htmlFor={inputId} className="block text-base font-medium leading-relaxed text-foreground">
          {question.questionText}
        </label>
        <Input id={inputId} placeholder="Type your answer" value={value} onChange={(event) => onChange(event.target.value)} className="mt-4" />
      </div>
    );
  }

  const options =
    question.questionType === "true_false"
      ? [
          { id: "true", text: "True" },
          { id: "false", text: "False" },
        ]
      : question.options ?? [];

  return (
    <fieldset>
      <legend className="text-base font-medium leading-relaxed text-foreground">{question.questionText}</legend>
      <div className={cn("mt-4 gap-2.5", question.questionType === "true_false" ? "grid grid-cols-2" : "flex flex-col")}>
        {options.map((option) => (
          <label
            key={option.id}
            className="flex cursor-pointer items-start gap-3 rounded-md border border-border bg-surface p-3.5 text-sm transition-colors hover:border-border-strong has-checked:border-primary has-checked:bg-primary-soft"
          >
            <input
              type="radio"
              name={`quiz-${question._id}`}
              value={option.id}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="mt-0.5 size-4 shrink-0 cursor-pointer"
            />
            <span className="text-foreground">{option.text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
