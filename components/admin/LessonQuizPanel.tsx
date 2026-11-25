"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Badge, Button, Card, CardHeader, Field, Input, useErrorDialog } from "@/components/ui";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import {
  createAssessment,
  deleteAssessment,
  getAssessment,
  removeQuestionFromAssessment,
  updateAssessment,
  type Assessment,
} from "@/lib/api/assessments";
import { jsonBody, request } from "@/lib/api/http";
import type { Lesson } from "@/lib/api/lessons";

type QuestionType = "multiple_choice" | "true_false" | "fill_in_the_gap";
const OPTION_IDS = ["a", "b", "c", "d"];
const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: "Multiple choice",
  true_false: "True or false",
  fill_in_the_gap: "Fill in the gap",
};

export function LessonQuizPanel({ lesson }: { lesson: Lesson }) {
  const showError = useErrorDialog();
  const [quiz, setQuiz] = useState<Assessment | null | undefined>(undefined);
  const [passMark, setPassMark] = useState("70");
  const [required, setRequired] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const apply = useCallback((data: Assessment | null) => {
    setQuiz(data);
    if (data) {
      setPassMark(String(data.passMark));
      setRequired(data.isRequired);
    }
  }, []);

  useEffect(() => {
    getAssessment(lesson._id)
      .then(apply)
      .catch(() => setQuiz(null));
  }, [lesson._id, apply]);

  async function run(key: string, action: () => Promise<Assessment | null>, message: string) {
    setBusy(key);
    try {
      apply(await action());
      toast.success(message);
    } catch (error) {
      showError({ title: "That change wasn't saved", error });
    } finally {
      setBusy(null);
    }
  }

  if (quiz === undefined) {
    return (
      <Card>
        <CardHeader title="Quiz" />
        <p className="mt-3 text-sm text-muted-foreground">Loading</p>
      </Card>
    );
  }

  if (!quiz) {
    return (
      <Card>
        <CardHeader title="Quiz" description="A short check at the end of the lesson. It can be required before learners move on." />
        <Button
          className="mt-4"
          size="sm"
          variant="secondary"
          loading={busy === "create"}
          onClick={() =>
            run(
              "create",
              () => createAssessment(lesson._id, { courseId: lesson.courseId, type: "quiz", title: `${lesson.title} quiz`, passMark: 70, isRequired: false }),
              "Quiz added"
            )
          }
        >
          Add a quiz
        </Button>
      </Card>
    );
  }

  const questions = (quiz.questions ?? []) as any[];
  const settingsChanged = Number(passMark) !== quiz.passMark || required !== quiz.isRequired;

  return (
    <Card>
      <CardHeader title="Quiz" description={`${questions.length} question${questions.length === 1 ? "" : "s"}`} />

      <div className="mt-4 grid grid-cols-[6rem_1fr] items-end gap-3">
        <Field label="Pass mark (%)" htmlFor="quiz-pass">
          <Input id="quiz-pass" type="number" min={1} max={100} value={passMark} onChange={(event) => setPassMark(event.target.value)} />
        </Field>
        <label className="flex h-10 cursor-pointer items-center gap-2 text-sm text-foreground">
          <input type="checkbox" className="size-4" checked={required} onChange={(event) => setRequired(event.target.checked)} />
          Required to continue
        </label>
      </div>
      {settingsChanged && (
        <Button
          className="mt-3"
          size="sm"
          variant="secondary"
          loading={busy === "settings"}
          onClick={() =>
            run(
              "settings",
              () => updateAssessment(quiz._id, { passMark: Math.min(100, Math.max(1, Number(passMark) || 70)), isRequired: required }),
              "Quiz settings saved"
            )
          }
        >
          Save quiz settings
        </Button>
      )}

      {questions.length > 0 && (
        <ol className="mt-5 divide-y divide-border border-y border-border">
          {questions.map((question, index) => (
            <li key={question._id} className="flex items-start justify-between gap-2 py-3">
              <div className="min-w-0">
                <p className="text-sm text-foreground">
                  {index + 1}. {question.questionText}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{QUESTION_TYPE_LABELS[question.questionType as QuestionType] ?? question.questionType}</p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="text-danger"
                disabled={busy === question._id}
                onClick={() => run(question._id, () => removeQuestionFromAssessment(quiz._id, question._id), "Question removed")}
              >
                Remove
              </Button>
            </li>
          ))}
        </ol>
      )}

      {adding ? (
        <QuestionForm
          quizId={quiz._id}
          onCancel={() => setAdding(false)}
          onAdded={(updated) => {
            apply(updated);
            setAdding(false);
          }}
        />
      ) : (
        <Button className="mt-4" size="sm" variant="secondary" onClick={() => setAdding(true)}>
          Add a question
        </Button>
      )}

      <div className="mt-5 border-t border-border pt-3">
        {confirmDelete ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Delete the quiz and everyone&apos;s attempts?</span>
            <Button
              size="sm"
              variant="secondary"
              className="text-danger"
              loading={busy === "delete"}
              onClick={() =>
                run(
                  "delete",
                  async () => {
                    await deleteAssessment(quiz._id);
                    return null;
                  },
                  "Quiz deleted"
                ).then(() => setConfirmDelete(false))
              }
            >
              Delete
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button size="sm" variant="ghost" className="text-danger" onClick={() => setConfirmDelete(true)}>
            Delete quiz
          </Button>
        )}
      </div>
    </Card>
  );
}

function QuestionForm({ quizId, onCancel, onAdded }: { quizId: string; onCancel: () => void; onAdded: (quiz: Assessment) => void }) {
  const showError = useErrorDialog();
  const [type, setType] = useState<QuestionType>("multiple_choice");
  const [text, setText] = useState("");
  const [options, setOptions] = useState<string[]>(["", "", "", ""]);
  const [correct, setCorrect] = useState("a");
  const [answer, setAnswer] = useState("");
  const [explanation, setExplanation] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const filledOptions = OPTION_IDS.map((id, index) => ({ id, text: options[index].trim() })).filter((option) => option.text);
    const body: Record<string, unknown> = {
      questionText: text.trim(),
      questionType: type,
      explanation: explanation.trim() || undefined,
    };
    if (type === "multiple_choice") {
      body.options = filledOptions;
      body.correctAnswer = correct;
    } else if (type === "true_false") {
      body.correctAnswer = correct === "false" ? "false" : "true";
    } else {
      body.correctAnswer = answer.trim();
    }

    setSaving(true);
    try {
      onAdded(await request<Assessment>(`/api/admin/assessments/${quizId}/questions`, jsonBody(body), "The question wasn't added."));
      toast.success("Question added");
    } catch (error) {
      showError({ title: "The question wasn't added", error });
    } finally {
      setSaving(false);
    }
  }

  const filledCount = options.filter((option) => option.trim()).length;
  const ready =
    text.trim() &&
    (type === "multiple_choice"
      ? filledCount >= 2 && options[OPTION_IDS.indexOf(correct)]?.trim()
      : type === "fill_in_the_gap"
        ? answer.trim()
        : true);

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 rounded-md border border-border p-3">
      <Field label="Type" htmlFor="question-type">
        <SelectInput
          id="question-type"
          value={type}
          onChange={(event) => {
            const next = event.target.value as QuestionType;
            setType(next);
            setCorrect(next === "true_false" ? "true" : "a");
          }}
        >
          {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((key) => (
            <option key={key} value={key}>
              {QUESTION_TYPE_LABELS[key]}
            </option>
          ))}
        </SelectInput>
      </Field>
      <Field label="Question" htmlFor="question-text">
        <TextArea id="question-text" rows={2} required value={text} onChange={(event) => setText(event.target.value)} />
      </Field>

      {type === "multiple_choice" && (
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-foreground">Options (tick the correct one)</legend>
          {OPTION_IDS.map((id, index) => (
            <div key={id} className="flex items-center gap-2">
              <input
                type="radio"
                name="correct-option"
                aria-label={`Option ${id.toUpperCase()} is correct`}
                className="size-4 shrink-0"
                checked={correct === id}
                onChange={() => setCorrect(id)}
              />
              <Input
                aria-label={`Option ${id.toUpperCase()}`}
                placeholder={`Option ${id.toUpperCase()}${index > 1 ? " (optional)" : ""}`}
                value={options[index]}
                onChange={(event) => setOptions((current) => current.map((value, position) => (position === index ? event.target.value : value)))}
              />
            </div>
          ))}
        </fieldset>
      )}

      {type === "true_false" && (
        <fieldset className="flex gap-4">
          <legend className="mb-2 text-sm font-medium text-foreground">Correct answer</legend>
          {["true", "false"].map((value) => (
            <label key={value} className="flex items-center gap-2 text-sm">
              <input type="radio" name="tf-answer" className="size-4" checked={correct === value} onChange={() => setCorrect(value)} />
              {value === "true" ? "True" : "False"}
            </label>
          ))}
        </fieldset>
      )}

      {type === "fill_in_the_gap" && (
        <Field label="Correct answer" htmlFor="question-answer">
          <Input id="question-answer" value={answer} onChange={(event) => setAnswer(event.target.value)} />
        </Field>
      )}

      <Field label="Explanation shown after answering (optional)" htmlFor="question-explanation">
        <TextArea id="question-explanation" rows={2} value={explanation} onChange={(event) => setExplanation(event.target.value)} />
      </Field>

      <div className="flex gap-2">
        <Button type="submit" size="sm" loading={saving} disabled={!ready}>
          Add question
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
      <Badge>Answers are checked automatically</Badge>
    </form>
  );
}
