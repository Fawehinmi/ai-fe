"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert, Badge, Button, Input, useErrorDialog } from "@/components/ui";
import { getQuizAttempts, getStudentQuiz, submitQuiz, type QuizAttempt, type QuizAttemptResult, type QuizData } from "@/lib/api/quiz";
import { cn } from "@/lib/utils";

export function LessonQuiz({ assessmentId, onPassed }: { assessmentId: string; onPassed?: () => void }) {
  const showError = useErrorDialog();
  const [quiz, setQuiz] = useState<QuizData | null | undefined>(undefined);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showMissing, setShowMissing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [quizData, attemptList] = await Promise.all([getStudentQuiz(assessmentId), getQuizAttempts(assessmentId)]);
      setQuiz(quizData);
      setAttempts(attemptList);
    } catch {
      setQuiz(null);
    }
  }, [assessmentId]);

  useEffect(() => {
    setResult(null);
    setAnswers({});
    load();
  }, [load]);

  if (quiz === undefined) return <p className="text-sm text-muted-foreground">Loading the quiz</p>;
  if (!quiz || quiz.questions.length === 0) return null;

  const passedBefore = attempts.some((attempt) => attempt.passed);
  const best = attempts.reduce((top, attempt) => Math.max(top, attempt.percentage), 0);
  const missing = quiz.questions.filter((question) => !(answers[question._id] ?? "").trim()).length;

  async function submit() {
    if (!quiz) return;
    if (missing > 0) {
      setShowMissing(true);
      return;
    }
    setSubmitting(true);
    try {
      const outcome = await submitQuiz(quiz._id, {
        answers: quiz.questions.map((question) => ({ questionId: question._id, answer: answers[question._id] ?? "" })),
      });
      setResult(outcome);
      setAttempts((current) => [{ _id: outcome.attemptId, assessmentId: quiz._id, userId: "", score: outcome.score, total: outcome.total, percentage: outcome.percentage, passed: outcome.passed, submittedAt: new Date().toISOString() }, ...current]);
      if (outcome.passed) onPassed?.();
    } catch (error) {
      showError({ title: "Your answers weren't submitted", error });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section aria-label="Quiz" className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-foreground">{quiz.title || "Quiz"}</h2>
        <span className="text-sm text-muted-foreground">
          Pass mark {quiz.passMark}%{quiz.isRequired ? ", required to continue" : ""}
          {attempts.length ? `. Best so far ${best}%` : ""}
        </span>
      </div>
      {quiz.instructions && <p className="text-sm text-muted-foreground">{quiz.instructions}</p>}
      {passedBefore && !result && <Badge tone="success">You passed this quiz</Badge>}

      {result ? (
        <div className="space-y-4">
          <Alert tone={result.passed ? "info" : "warning"}>
            {result.passed
              ? `You scored ${result.percentage}% and passed.`
              : `You scored ${result.percentage}%. You need ${result.passMark}% to pass. Read the explanations, then try again.`}
          </Alert>
          <ol className="space-y-3">
            {quiz.questions.map((question, index) => {
              const marked = result.answers.find((answer) => answer.questionId === question._id);
              return (
                <li key={question._id} className="border-l-2 pl-4" style={{ borderColor: marked?.correct ? "var(--color-success, #0B7A5A)" : "var(--color-danger, #D92D20)" }}>
                  <p className="text-sm font-medium text-foreground">
                    {index + 1}. {question.questionText}
                  </p>
                  <p className={cn("mt-1 text-sm", marked?.correct ? "text-success" : "text-danger")}>
                    {marked?.correct ? "Correct" : `Correct answer: ${marked?.correctAnswer ?? ""}`}
                  </p>
                  {marked?.explanation && <p className="mt-1 text-sm text-muted-foreground">{marked.explanation}</p>}
                </li>
              );
            })}
          </ol>
          {!result.passed && (
            <Button
              variant="secondary"
              onClick={() => {
                setResult(null);
                setAnswers({});
                setShowMissing(false);
              }}
            >
              Try again
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <ol className="space-y-5">
            {quiz.questions.map((question, index) => {
              const unanswered = showMissing && !(answers[question._id] ?? "").trim();
              return (
                <li key={question._id}>
                  <p className={cn("text-sm font-medium", unanswered ? "text-danger" : "text-foreground")}>
                    {index + 1}. {question.questionText}
                  </p>
                  {question.options && question.options.length > 0 ? (
                    <div className="mt-2 space-y-2">
                      {question.options.map((option) => (
                        <label
                          key={option.id}
                          className="flex cursor-pointer items-start gap-3 rounded-md border border-border bg-surface p-3 text-sm hover:border-border-strong has-checked:border-primary has-checked:bg-primary-soft"
                        >
                          <input
                            type="radio"
                            name={question._id}
                            className="mt-0.5 size-4 shrink-0"
                            checked={answers[question._id] === option.id}
                            onChange={() => setAnswers((current) => ({ ...current, [question._id]: option.id }))}
                          />
                          <span className="text-foreground">{option.text}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <Input
                      className="mt-2"
                      aria-label={`Answer to question ${index + 1}`}
                      placeholder="Type your answer"
                      value={answers[question._id] ?? ""}
                      onChange={(event) => setAnswers((current) => ({ ...current, [question._id]: event.target.value }))}
                    />
                  )}
                </li>
              );
            })}
          </ol>
          {showMissing && missing > 0 && (
            <p className="text-sm text-danger">{missing === 1 ? "1 question still needs an answer." : `${missing} questions still need an answer.`}</p>
          )}
          <Button loading={submitting} onClick={submit}>
            Submit answers
          </Button>
        </div>
      )}
    </section>
  );
}
