"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Card, CardHeader, Input, useErrorDialog } from "@/components/ui";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  getCourseGrading,
  resetCourseGrading,
  saveCourseGrading,
  type CourseGrading,
  type GradeCategory,
} from "@/lib/api/activities";
import { cn } from "@/lib/utils";

export function CourseGradingCard({ courseId }: { courseId: string }) {
  const showError = useErrorDialog();
  const [grading, setGrading] = useState<CourseGrading | null>(null);
  const [weights, setWeights] = useState<Record<GradeCategory, string>>({ quizzes: "", assignments: "", project: "", exam: "" });
  const [passMark, setPassMark] = useState("");
  const [busy, setBusy] = useState<"save" | "reset" | null>(null);

  function apply(data: CourseGrading) {
    setGrading(data);
    setWeights(Object.fromEntries(CATEGORIES.map((category) => [category, String(data.weights[category] ?? 0)])) as Record<GradeCategory, string>);
    setPassMark(String(data.passMark));
  }

  useEffect(() => {
    getCourseGrading(courseId)
      .then(apply)
      .catch(() => undefined);
  }, [courseId]);

  if (!grading) {
    return (
      <Card>
        <CardHeader title="Grade settings" />
        <p className="mt-3 text-sm text-muted-foreground">Loading</p>
      </Card>
    );
  }

  const numbers = Object.fromEntries(CATEGORIES.map((category) => [category, Number.parseInt(weights[category] || "0", 10) || 0])) as Record<GradeCategory, number>;
  const total = CATEGORIES.reduce((sum, category) => sum + numbers[category], 0);
  const pass = Number.parseInt(passMark || "0", 10) || 0;
  const dirty = CATEGORIES.some((category) => numbers[category] !== grading.weights[category]) || pass !== grading.passMark;

  async function save() {
    setBusy("save");
    try {
      apply(await saveCourseGrading(courseId, { weights: numbers, passMark: pass }));
      toast.success("Grade settings saved");
    } catch (error) {
      showError({ title: "Grade settings weren't saved", error });
    } finally {
      setBusy(null);
    }
  }

  async function reset() {
    setBusy("reset");
    try {
      apply(await resetCourseGrading(courseId));
      toast.success("Using the platform defaults");
    } catch (error) {
      showError({ title: "Grade settings weren't reset", error });
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card>
      <CardHeader
        title="Grade settings"
        description={grading.usingDefaults ? "Using the defaults from Settings." : "This course has its own weights."}
      />
      <div className="mt-4 space-y-3">
        {CATEGORIES.map((category) => (
          <label key={category} className="flex items-center justify-between gap-3 text-sm">
            <span className="text-foreground">{CATEGORY_LABELS[category]}</span>
            <span className="flex items-center gap-1.5">
              <Input
                type="number"
                min={0}
                max={100}
                className="w-20 text-right tabular-nums"
                aria-label={`${CATEGORY_LABELS[category]} weight`}
                value={weights[category]}
                onChange={(event) => setWeights((current) => ({ ...current, [category]: event.target.value }))}
              />
              <span className="text-muted-foreground">%</span>
            </span>
          </label>
        ))}
        <div className={cn("flex justify-between border-t border-border pt-3 text-sm font-medium", total === 100 ? "text-foreground" : "text-danger")}>
          <span>Total</span>
          <span className="tabular-nums">{total}%{total !== 100 ? " (must be 100)" : ""}</span>
        </div>
        <label className="flex items-center justify-between gap-3 border-t border-border pt-3 text-sm">
          <span className="text-foreground">Pass mark</span>
          <span className="flex items-center gap-1.5">
            <Input
              type="number"
              min={1}
              max={100}
              className="w-20 text-right tabular-nums"
              aria-label="Pass mark"
              value={passMark}
              onChange={(event) => setPassMark(event.target.value)}
            />
            <span className="text-muted-foreground">%</span>
          </span>
        </label>
        <p className="text-xs text-muted-foreground">
          Each activity counts equally within its category. Categories with nothing marked yet are left out of the running grade.
        </p>
        <div className="flex flex-col gap-2 pt-1">
          <Button variant="secondary" loading={busy === "save"} disabled={!dirty || total !== 100 || pass < 1 || pass > 100} onClick={save}>
            Save grade settings
          </Button>
          {!grading.usingDefaults && (
            <Button variant="ghost" size="sm" loading={busy === "reset"} onClick={reset}>
              Use platform defaults
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
