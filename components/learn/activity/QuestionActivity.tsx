"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, Button, Card, useErrorDialog } from "@/components/ui";
import { Dialog } from "@/components/ui/Dialog";
import { Markdown } from "@/components/learn/Markdown";
import { ACTIVITY_KIND_LABELS } from "@/lib/api/activities";
import { formatWhen, startAttempt, type ActivityDetail } from "@/lib/api/learner-activities";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium tabular-nums text-foreground">{value}</dd>
    </div>
  );
}

export function QuestionActivity({ detail }: { detail: ActivityDetail }) {
  const router = useRouter();
  const showError = useErrorDialog();
  const [confirming, setConfirming] = useState(false);
  const [starting, setStarting] = useState(false);
  const { activity } = detail;

  async function begin() {
    setStarting(true);
    try {
      const { attemptId } = await startAttempt(activity._id);
      router.push(`/activities/${activity._id}/attempt/${attemptId}`);
    } catch (error) {
      setStarting(false);
      setConfirming(false);
      showError({ title: "The attempt didn't start", error });
    }
  }

  const reasonText: Record<NonNullable<ActivityDetail["reason"]>, string> = {
    not_open: detail.opensAt ? `Opens ${formatWhen(detail.opensAt)}.` : "This activity hasn't opened yet.",
    closed: "This activity is closed. The due date has passed.",
    no_attempts: "You've used all your attempts.",
    not_questions: "",
  };

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 gap-4 rounded-md border border-border bg-surface p-4 sm:grid-cols-3 lg:grid-cols-6">
        <Fact label="Questions" value={String(activity.questionCount)} />
        <Fact label="Marks" value={String(activity.maxPoints)} />
        <Fact label="Time limit" value={activity.timeLimitMinutes ? `${activity.timeLimitMinutes} min` : "None"} />
        <Fact
          label="Attempts"
          value={activity.maxAttempts ? `${detail.attemptsLeft ?? 0} of ${activity.maxAttempts} left` : "Unlimited"}
        />
        <Fact label="Pass mark" value={`${activity.passPercent}%`} />
        <Fact label="Due" value={detail.dueAt ? formatWhen(detail.dueAt) : "No deadline"} />
      </dl>

      {activity.instructions.trim() && <Markdown source={activity.instructions} />}

      <div className="flex flex-wrap items-center gap-3">
        {detail.inProgressAttemptId ? (
          <Button onClick={() => router.push(`/activities/${activity._id}/attempt/${detail.inProgressAttemptId}`)}>Continue attempt</Button>
        ) : detail.canStart ? (
          <Button onClick={() => (activity.timeLimitMinutes ? setConfirming(true) : begin())} loading={starting && !confirming}>
            {detail.attempts.length ? "Start another attempt" : `Start the ${ACTIVITY_KIND_LABELS[activity.kind].toLowerCase()}`}
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">{detail.reason ? reasonText[detail.reason] : ""}</p>
        )}
        {detail.passed && (
          <Badge tone="success" dot>
            Passed{detail.bestPercent !== null ? `, best ${detail.bestPercent}%` : ""}
          </Badge>
        )}
      </div>

      {detail.attempts.length > 0 && (
        <section aria-label="Your attempts">
          <h2 className="mb-3 text-base font-semibold text-foreground">Your attempts</h2>
          <ul className="divide-y divide-border rounded-md border border-border bg-surface">
            {[...detail.attempts].reverse().map((attempt) => (
              <li key={attempt._id}>
                <Link
                  href={`/activities/${activity._id}/attempt/${attempt._id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted"
                >
                  <span>
                    <span className="block text-sm font-medium text-foreground">Attempt {attempt.attemptNumber}</span>
                    <span className="block text-xs text-muted-foreground">
                      {attempt.status === "in_progress" ? "In progress" : attempt.submittedAt ? `Handed in ${formatWhen(attempt.submittedAt)}` : ""}
                    </span>
                  </span>
                  <span className="text-sm tabular-nums">
                    {attempt.status === "in_progress" ? (
                      <span className="text-primary">Continue</span>
                    ) : attempt.percent !== null ? (
                      <span className={attempt.passed ? "text-success" : "text-foreground"}>{attempt.percent}%</span>
                    ) : attempt.needsMarking ? (
                      <span className="text-muted-foreground">Being marked</span>
                    ) : (
                      <span className="text-muted-foreground">Grade not released yet</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Dialog open={confirming} onClose={() => setConfirming(false)} title={`Start the ${ACTIVITY_KIND_LABELS[activity.kind].toLowerCase()}?`}>
        <div className="space-y-4">
          <p className="text-sm text-foreground">
            You&apos;ll have {activity.timeLimitMinutes} minutes. The timer starts now and keeps running if you close the page, and your answers are handed
            in automatically when it ends.
          </p>
          {activity.maxAttempts > 0 && (
            <p className="text-sm text-muted-foreground">
              This uses one of your {activity.maxAttempts} attempt{activity.maxAttempts === 1 ? "" : "s"}.
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              Not yet
            </Button>
            <Button loading={starting} onClick={begin}>
              Start now
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
