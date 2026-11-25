"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Alert, Button, Card, EmptyState, ErrorState, Input, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { getPlacementTest, skipPlacementTest, submitPlacementTest, type PlacementTest } from "@/lib/api/applications";
import { cn } from "@/lib/utils";

export default function PlacementTestPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const showError = useErrorDialog();

  const [test, setTest] = useState<PlacementTest | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [skipped, setSkipped] = useState<Record<string, boolean>>({});
  const [showMissing, setShowMissing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    try {
      setTest(await getPlacementTest(id));
      setFailure(null);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : "The placement test couldn't be loaded.");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const skills = useMemo(() => (test?.levels ?? []).flatMap((level) => level.skills), [test]);
  const missing = skills
    .filter((skill) => !skipped[skill.skillId])
    .flatMap((skill) => skill.questions)
    .filter((question) => !(answers[question._id] ?? "").trim()).length;

  async function submit() {
    if (missing > 0) {
      setShowMissing(true);
      return;
    }
    setSubmitting(true);
    try {
      await submitPlacementTest(
        id,
        skills
          .filter((skill) => !skipped[skill.skillId])
          .map((skill) => ({
            skillId: skill.skillId,
            answers: skill.questions.map((question) => ({ questionId: question._id, answer: answers[question._id] ?? "" })),
          }))
      );
      toast.success("Placement test submitted");
      router.push(`/applications/${id}`);
    } catch (error) {
      setSubmitting(false);
      showError({ title: "Your answers weren't submitted", error });
    }
  }

  async function skipAll() {
    setSubmitting(true);
    try {
      await skipPlacementTest(id);
      router.push(`/applications/${id}`);
    } catch (error) {
      setSubmitting(false);
      showError({ title: "That didn't work", error });
    }
  }

  const back = (
    <Link href={`/applications/${id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Your application
    </Link>
  );

  if (failure) {
    return (
      <>
        {back}
        <Card>
          <ErrorState title="The placement test isn't available" description={failure} onRetry={load} />
        </Card>
      </>
    );
  }
  if (!test) {
    return (
      <>
        {back}
        <PageLoader label="Preparing your test" />
      </>
    );
  }

  if (skills.length === 0) {
    return (
      <>
        {back}
        <Card>
          <EmptyState
            title="There are no placement questions yet"
            description="You'll start at the beginning of the programme."
            action={
              <Button loading={submitting} onClick={skipAll}>
                Continue
              </Button>
            }
          />
        </Card>
      </>
    );
  }

  return (
    <>
      {back}
      <PageHeader
        title="Placement test"
        description={`Answer the questions for each skill. A skill passes at ${test.passPercentage}%. If you haven't learned a skill yet, tick "I haven't learned this yet" to skip it.`}
      />

      <div className="space-y-8">
        {test.levels.map((level) => (
          <section key={level.levelId} aria-label={level.levelName} className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground">{level.levelName}</h2>
            {level.skills.map((skill) => {
              const isSkipped = Boolean(skipped[skill.skillId]);
              return (
                <Card key={skill.skillId}>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="font-semibold text-foreground">{skill.skillName}</h3>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                      <input
                        type="checkbox"
                        className="size-4"
                        checked={isSkipped}
                        onChange={(event) => setSkipped((current) => ({ ...current, [skill.skillId]: event.target.checked }))}
                      />
                      I haven&apos;t learned this yet
                    </label>
                  </div>

                  {!isSkipped && (
                    <ol className="mt-4 space-y-5">
                      {skill.questions.map((question, index) => {
                        const unanswered = showMissing && !(answers[question._id] ?? "").trim();
                        return (
                          <li key={question._id}>
                            <p className={cn("text-sm font-medium", unanswered ? "text-danger" : "text-foreground")}>
                              {index + 1}. {question.questionText}
                            </p>
                            {question.questionType === "multiple_choice" ? (
                              <div className="mt-2 space-y-2">
                                {question.options?.map((option) => (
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
                  )}
                </Card>
              );
            })}
          </section>
        ))}
      </div>

      {showMissing && missing > 0 && (
        <Alert tone="warning" className="mt-6">
          {missing === 1 ? "1 question still needs an answer." : `${missing} questions still need an answer.`} Answer them, or tick
          &quot;I haven&apos;t learned this yet&quot; for that skill.
        </Alert>
      )}

      <div className="sticky bottom-0 mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-border bg-background py-4">
        <Button variant="ghost" disabled={submitting} onClick={skipAll}>
          Skip the test
        </Button>
        <Button size="lg" loading={submitting} onClick={submit}>
          Submit answers
        </Button>
      </div>
    </>
  );
}
