"use client";

import { Input } from "@/components/ui";
import type { RubricCriterion } from "@/lib/api/activities";
import { cn } from "@/lib/utils";

export type RubricValues = Record<string, { points: string; comment: string }>;

type Criterion = RubricCriterion & { _id: string };

export function emptyRubricValues(rubric: Criterion[], scores?: { criterionId: string; points: number; comment?: string }[]): RubricValues {
  const given = new Map((scores ?? []).map((score) => [String(score.criterionId), score]));
  return Object.fromEntries(
    rubric.map((criterion) => {
      const score = given.get(criterion._id);
      return [criterion._id, { points: score ? String(score.points) : "", comment: score?.comment ?? "" }];
    })
  );
}

export function rubricTotal(rubric: Criterion[], values: RubricValues): number {
  return rubric.reduce((sum, criterion) => sum + (Number(values[criterion._id]?.points) || 0), 0);
}

export function rubricComplete(rubric: Criterion[], values: RubricValues): boolean {
  return rubric.every((criterion) => {
    const raw = values[criterion._id]?.points ?? "";
    const points = Number(raw);
    return raw !== "" && !Number.isNaN(points) && points >= 0 && points <= criterion.maxPoints;
  });
}

export function rubricScores(rubric: Criterion[], values: RubricValues) {
  return rubric.map((criterion) => ({
    criterionId: criterion._id,
    points: Number(values[criterion._id]?.points) || 0,
    comment: values[criterion._id]?.comment?.trim() ?? "",
  }));
}

/** Score each criterion by choosing a level, or type marks directly */
export function RubricScorer({
  rubric,
  values,
  onChange,
  showComments = true,
  disabled,
}: {
  rubric: Criterion[];
  values: RubricValues;
  onChange: (values: RubricValues) => void;
  showComments?: boolean;
  disabled?: boolean;
}) {
  function set(criterionId: string, changes: Partial<{ points: string; comment: string }>) {
    onChange({ ...values, [criterionId]: { ...(values[criterionId] ?? { points: "", comment: "" }), ...changes } });
  }

  return (
    <ol className="space-y-5">
      {rubric.map((criterion) => {
        const value = values[criterion._id] ?? { points: "", comment: "" };
        const points = value.points === "" ? null : Number(value.points);
        const over = points !== null && points > criterion.maxPoints;
        return (
          <li key={criterion._id} className="space-y-2">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm font-medium text-foreground">{criterion.title}</p>
              <span className="shrink-0 text-xs text-muted-foreground">of {criterion.maxPoints}</span>
            </div>
            {criterion.description && <p className="text-xs text-muted-foreground">{criterion.description}</p>}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={`Level for ${criterion.title}`}>
              {criterion.levels.map((level) => {
                const active = points === level.points;
                return (
                  <button
                    key={`${level.label}-${level.points}`}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    title={level.description || undefined}
                    onClick={() => set(criterion._id, { points: String(level.points) })}
                    className={cn(
                      "h-8 rounded-md border px-2.5 text-xs font-medium transition-colors disabled:opacity-50",
                      active ? "border-primary bg-primary-soft text-primary" : "border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-foreground"
                    )}
                  >
                    {level.label} <span className="tabular-nums">{level.points}</span>
                  </button>
                );
              })}
              <Input
                type="number"
                min={0}
                max={criterion.maxPoints}
                step="0.5"
                disabled={disabled}
                aria-label={`Marks for ${criterion.title}`}
                className={cn("h-8 w-20 text-right tabular-nums", over && "border-danger")}
                value={value.points}
                onChange={(event) => set(criterion._id, { points: event.target.value })}
              />
            </div>
            {showComments && (
              <Input
                aria-label={`Comment on ${criterion.title}`}
                placeholder="Comment (optional)"
                disabled={disabled}
                value={value.comment}
                onChange={(event) => set(criterion._id, { comment: event.target.value })}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
