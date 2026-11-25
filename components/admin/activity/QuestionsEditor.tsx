"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button, Card, CardHeader, EmptyState, useErrorDialog } from "@/components/ui";
import { QuestionForm } from "@/components/admin/activity/QuestionForm";
import {
  addQuestion,
  QUESTION_KIND_LABELS,
  removeQuestion,
  reorderQuestions,
  updateQuestion,
  type Activity,
  type QuestionInput,
} from "@/lib/api/activities";

export function QuestionsEditor({ activity, onChange }: { activity: Activity; onChange: (activity: Activity) => void }) {
  const showError = useErrorDialog();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function run(key: string, action: () => Promise<Activity>, message: string) {
    setBusy(key);
    try {
      onChange(await action());
      toast.success(message);
      return true;
    } catch (error) {
      showError({ title: "That change wasn't saved", error });
      return false;
    } finally {
      setBusy(null);
    }
  }

  async function move(index: number, by: -1 | 1) {
    const ids = activity.questions.map((question) => question._id);
    const target = index + by;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await run(`move-${index}`, () => reorderQuestions(activity._id, ids), "Order saved");
  }

  async function save(input: QuestionInput) {
    const ok =
      editing === "new"
        ? await run("save", () => addQuestion(activity._id, input), "Question added")
        : await run("save", () => updateQuestion(activity._id, editing as string, input), "Question saved");
    if (ok) setEditing(null);
  }

  const total = activity.questions.reduce((sum, question) => sum + question.points, 0);

  return (
    <Card>
      <CardHeader
        title="Questions"
        description={`${activity.questions.length} question${activity.questions.length === 1 ? "" : "s"}, ${total} mark${total === 1 ? "" : "s"} in total.`}
      />

      {activity.questions.length === 0 && editing !== "new" ? (
        <EmptyState title="No questions yet" description="Add the first question. Mix types freely: written answers go to the marking queue." />
      ) : (
        <ol className="mt-4 divide-y divide-border border-y border-border">
          {activity.questions.map((question, index) => (
            <li key={question._id} className="py-3">
              {editing === question._id ? (
                <QuestionForm initial={question} saving={busy === "save"} submitLabel="Save question" onSubmit={save} onCancel={() => setEditing(null)} />
              ) : (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      {index + 1}. {QUESTION_KIND_LABELS[question.type]}, {question.points} mark{question.points === 1 ? "" : "s"}
                    </p>
                    <p className="line-clamp-2 text-sm text-foreground">{question.text}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button size="sm" variant="ghost" aria-label="Move up" disabled={index === 0 || busy !== null} onClick={() => move(index, -1)}>
                      Up
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Move down"
                      disabled={index === activity.questions.length - 1 || busy !== null}
                      onClick={() => move(index, 1)}
                    >
                      Down
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(question._id)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-danger"
                      disabled={busy === question._id}
                      onClick={() => run(question._id, () => removeQuestion(activity._id, question._id), "Question removed")}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}

      <div className="mt-4">
        {editing === "new" ? (
          <QuestionForm saving={busy === "save"} submitLabel="Add question" onSubmit={save} onCancel={() => setEditing(null)} />
        ) : (
          <Button variant="secondary" size="sm" disabled={editing !== null} onClick={() => setEditing("new")}>
            Add a question
          </Button>
        )}
      </div>
    </Card>
  );
}
