"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button, Card, CardHeader, Input, useErrorDialog } from "@/components/ui";
import { saveRubric, type Activity, type RubricCriterion } from "@/lib/api/activities";

function standardLevels(max: number) {
  return [
    { label: "Excellent", points: max, description: "" },
    { label: "Good", points: Math.round(max * 0.7), description: "" },
    { label: "Needs work", points: Math.round(max * 0.4), description: "" },
    { label: "Missing", points: 0, description: "" },
  ];
}

export function RubricEditor({ activity, onChange }: { activity: Activity; onChange: (activity: Activity) => void }) {
  const showError = useErrorDialog();
  const [criteria, setCriteria] = useState<RubricCriterion[]>(activity.rubric);
  const [saving, setSaving] = useState(false);

  const total = criteria.reduce((sum, criterion) => sum + (Number(criterion.maxPoints) || 0), 0);
  const dirty = JSON.stringify(criteria) !== JSON.stringify(activity.rubric);
  const ready = criteria.every(
    (criterion) => criterion.title.trim() && criterion.levels.every((level) => level.label.trim() && level.points <= criterion.maxPoints)
  );

  function update(index: number, changes: Partial<RubricCriterion>) {
    setCriteria((current) => current.map((criterion, position) => (position === index ? { ...criterion, ...changes } : criterion)));
  }

  async function save() {
    setSaving(true);
    try {
      const updated = await saveRubric(
        activity._id,
        criteria.map((criterion) => ({ ...criterion, maxPoints: Number(criterion.maxPoints) || 0 }))
      );
      onChange(updated);
      setCriteria(updated.rubric);
      toast.success("Rubric saved");
    } catch (error) {
      showError({ title: "The rubric wasn't saved", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader
        title="Rubric"
        description={
          criteria.length
            ? `Marked out of ${total}, the total of the criteria. Learners see the rubric before they hand in.`
            : "Without a rubric, staff give one total mark. Add criteria to mark each part separately."
        }
      />

      <ol className="mt-4 space-y-4">
        {criteria.map((criterion, index) => (
          <li key={criterion._id ?? `new-${index}`} className="space-y-3 rounded-md border border-border p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_7rem]">
              <Input
                aria-label="Criterion"
                placeholder="Circuit works as described"
                value={criterion.title}
                onChange={(event) => update(index, { title: event.target.value })}
              />
              <Input
                aria-label="Marks for this criterion"
                type="number"
                min={0}
                value={criterion.maxPoints}
                onChange={(event) => update(index, { maxPoints: Number(event.target.value) })}
              />
            </div>
            <Input
              aria-label="What this criterion looks for (optional)"
              placeholder="What this criterion looks for (optional)"
              value={criterion.description}
              onChange={(event) => update(index, { description: event.target.value })}
            />
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Levels, highest first</p>
              {criterion.levels.map((level, levelIndex) => (
                <div key={levelIndex} className="grid grid-cols-[1fr_5rem_auto] gap-2">
                  <Input
                    aria-label="Level name"
                    value={level.label}
                    onChange={(event) =>
                      update(index, { levels: criterion.levels.map((item, position) => (position === levelIndex ? { ...item, label: event.target.value } : item)) })
                    }
                  />
                  <Input
                    aria-label="Level marks"
                    type="number"
                    min={0}
                    max={criterion.maxPoints}
                    className={level.points > criterion.maxPoints ? "border-danger" : undefined}
                    value={level.points}
                    onChange={(event) =>
                      update(index, {
                        levels: criterion.levels.map((item, position) => (position === levelIndex ? { ...item, points: Number(event.target.value) } : item)),
                      })
                    }
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Remove level"
                    onClick={() => update(index, { levels: criterion.levels.filter((_, position) => position !== levelIndex) })}
                  >
                    Remove
                  </Button>
                </div>
              ))}
              <div className="flex flex-wrap gap-2">
                {criterion.levels.length < 6 && (
                  <Button size="sm" variant="ghost" onClick={() => update(index, { levels: [...criterion.levels, { label: "", points: 0, description: "" }] })}>
                    Add a level
                  </Button>
                )}
                <Button size="sm" variant="ghost" className="text-danger" onClick={() => setCriteria((current) => current.filter((_, position) => position !== index))}>
                  Remove criterion
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Button
          size="sm"
          variant="secondary"
          disabled={criteria.length >= 15}
          onClick={() => setCriteria((current) => [...current, { title: "", description: "", maxPoints: 10, levels: standardLevels(10) }])}
        >
          Add a criterion
        </Button>
        {dirty && (
          <Button loading={saving} disabled={!ready} onClick={save}>
            Save rubric
          </Button>
        )}
      </div>
    </Card>
  );
}
