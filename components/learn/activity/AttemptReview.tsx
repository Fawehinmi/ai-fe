"use client";

import { Alert, Badge } from "@/components/ui";
import { QUESTION_KIND_LABELS } from "@/lib/api/activities";
import type { AttemptQuestion, AttemptView } from "@/lib/api/learner-activities";
import { cn } from "@/lib/utils";

function answerText(question: AttemptQuestion): string {
  const value = question.answer;
  if (value === null || value === undefined || (Array.isArray(value) && value.length === 0) || value === "") return "No answer";
  if (question.options.length) {
    const ids = Array.isArray(value) ? value : [value];
    return ids.map((id) => question.options.find((option) => option.id === id)?.text ?? id).join(", ");
  }
  return Array.isArray(value) ? value.join(", ") : value;
}

export function AttemptReview({ view }: { view: AttemptView }) {
  const { attempt, activity } = view;
  const scored = attempt.percent !== null;

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        {scored ? (
          <div className="flex flex-wrap items-baseline gap-3">
            <p className="text-3xl font-semibold tabular-nums text-foreground">{attempt.percent}%</p>
            <p className="text-muted-foreground">
              {attempt.score} of {attempt.maxScore} marks
            </p>
            {attempt.passed !== null &&
              (attempt.passed ? (
                <Badge tone="success" dot>
                  Passed
                </Badge>
              ) : (
                <Badge tone="danger" dot>
                  Below the {activity.passPercent}% pass mark
                </Badge>
              ))}
          </div>
        ) : null}
        {attempt.autoSubmitted && <Alert tone="info">Time ran out, so your saved answers were handed in automatically.</Alert>}
        {attempt.needsMarking && (
          <Alert tone="info">Some of your answers are marked by your instructor. Your final score appears once they&apos;re marked.</Alert>
        )}
        {!attempt.needsMarking && !scored && <Alert tone="info">Your answers are in. Your instructor will release the grades soon.</Alert>}
      </div>

      <ol className="space-y-6">
        {view.questions.map((question, index) => {
          const awarded = question.pointsAwarded;
          return (
            <li key={question._id} className="border-l-2 border-border pl-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  Question {index + 1}, {QUESTION_KIND_LABELS[question.type]}
                </p>
                {awarded !== undefined && (
                  <p className={cn("text-sm tabular-nums", awarded === null ? "text-muted-foreground" : awarded >= question.points ? "text-success" : awarded > 0 ? "text-warning" : "text-danger")}>
                    {awarded === null ? "Waiting for marking" : `${awarded} of ${question.points}`}
                  </p>
                )}
              </div>
              <p className="mt-1 whitespace-pre-line text-foreground">{question.text}</p>
              <p className="mt-2 text-sm">
                <span className="text-muted-foreground">Your answer: </span>
                <span className="whitespace-pre-line text-foreground">{answerText(question)}</span>
              </p>
              {view.answersRevealed && question.options.some((option) => option.isCorrect) && (
                <p className="mt-1 text-sm">
                  <span className="text-muted-foreground">Correct: </span>
                  <span className="text-success">
                    {question.options
                      .filter((option) => option.isCorrect)
                      .map((option) => option.text)
                      .join(", ")}
                  </span>
                </p>
              )}
              {view.answersRevealed && (question.acceptedAnswers?.length ?? 0) > 0 && (
                <p className="mt-1 text-sm">
                  <span className="text-muted-foreground">Accepted answers: </span>
                  <span className="text-success">{question.acceptedAnswers!.join(", ")}</span>
                </p>
              )}
              {question.explanation && <p className="mt-2 text-sm text-muted-foreground">{question.explanation}</p>}
              {question.feedback && (
                <p className="mt-2 rounded-md bg-muted px-3 py-2 text-sm text-foreground">
                  <span className="font-medium">Instructor: </span>
                  {question.feedback}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
