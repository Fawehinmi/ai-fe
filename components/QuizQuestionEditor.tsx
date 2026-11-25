"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  CheckboxField,
  ErrorState,
  Field,
  IconButton,
  Input,
  SegmentedControl,
  Spinner,
  Textarea,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { Plus, Trash, X } from "@/components/ui/icons";
import { deleteAssessment, getAssessment, removeQuestionFromAssessment, updateAssessment, type Assessment } from "@/lib/api/assessments";
import { cn } from "@/lib/utils";

type QuestionType = "multiple_choice" | "true_false" | "fill_in_the_gap";

interface Option {
  id: string;
  text: string;
}

interface Draft {
  questionText: string;
  questionType: QuestionType;
  options: Option[];
  correctAnswer: string;
  explanation: string;
}

interface StoredQuestion {
  _id: string;
  questionText: string;
  questionType?: QuestionType;
}

const OPTION_IDS = ["a", "b", "c", "d", "e", "f"];

const typeOptions = [
  { value: "multiple_choice", label: "Multiple choice" },
  { value: "true_false", label: "True or false" },
  { value: "fill_in_the_gap", label: "Fill in the gap" },
] as const;

const typeLabels: Record<QuestionType, string> = {
  multiple_choice: "Multiple choice",
  true_false: "True or false",
  fill_in_the_gap: "Fill in the gap",
};

function newDraft(questionType: QuestionType = "multiple_choice"): Draft {
  return {
    questionText: "",
    questionType,
    options: OPTION_IDS.slice(0, 4).map((id) => ({ id, text: "" })),
    correctAnswer: "",
    explanation: "",
  };
}

interface QuizQuestionEditorProps {
  lessonId: string;
  assessmentId: string;
  onDelete?: () => void;
}

export default function QuizQuestionEditor({ lessonId, assessmentId, onDelete }: QuizQuestionEditorProps) {
  const confirm = useConfirm();
  const showError = useErrorDialog();

  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [failed, setFailed] = useState(false);
  const [settings, setSettings] = useState({ title: "", instructions: "", passMark: "80", isRequired: true });
  const [savingSettings, setSavingSettings] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => newDraft());
  const [draftError, setDraftError] = useState("");
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const data = await getAssessment(lessonId);
      setAssessment(data);
      if (data) {
        setSettings({ title: data.title, instructions: data.instructions ?? "", passMark: String(data.passMark), isRequired: data.isRequired });
      }
    } catch {
      setFailed(true);
    }
  }, [lessonId]);

  useEffect(() => {
    load();
  }, [load, assessmentId]);

  if (failed) return <ErrorState title="The quiz didn't load" onRetry={load} />;

  if (!assessment) {
    return (
      <div role="status" className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
        <Spinner className="text-primary" />
        Loading the quiz
      </div>
    );
  }

  const questions = (assessment.questions ?? []) as StoredQuestion[];
  const settingsDirty =
    settings.title !== assessment.title ||
    settings.instructions !== (assessment.instructions ?? "") ||
    settings.passMark !== String(assessment.passMark) ||
    settings.isRequired !== assessment.isRequired;

  async function saveSettings(event: FormEvent) {
    event.preventDefault();
    if (!assessment) return;
    setSavingSettings(true);
    try {
      const passMark = Math.min(100, Math.max(1, parseInt(settings.passMark, 10) || assessment.passMark));
      const updated = await updateAssessment(assessment._id, {
        title: settings.title.trim() || assessment.title,
        instructions: settings.instructions.trim() || undefined,
        passMark,
        isRequired: settings.isRequired,
      });
      setAssessment(updated);
      setSettings({ title: updated.title, instructions: updated.instructions ?? "", passMark: String(updated.passMark), isRequired: updated.isRequired });
      toast.success("Quiz settings saved");
    } catch (error) {
      showError({ title: "The quiz settings weren't saved", error });
    } finally {
      setSavingSettings(false);
    }
  }

  async function removeQuiz() {
    if (!assessment) return;
    const confirmed = await confirm({
      title: "Delete this quiz?",
      description: "All of its questions are deleted too. This can't be undone.",
      confirmLabel: "Delete quiz",
      tone: "danger",
    });
    if (!confirmed) return;
    setDeleting(true);
    try {
      await deleteAssessment(assessment._id);
      toast.success("Quiz deleted");
      onDelete?.();
    } catch (error) {
      setDeleting(false);
      showError({ title: "The quiz wasn't deleted", error });
    }
  }

  async function removeQuestion(question: StoredQuestion) {
    if (!assessment) return;
    const confirmed = await confirm({
      title: "Remove this question?",
      description: question.questionText,
      confirmLabel: "Remove question",
      tone: "danger",
    });
    if (!confirmed) return;
    setRemovingId(question._id);
    try {
      setAssessment(await removeQuestionFromAssessment(assessment._id, question._id));
      toast.success("Question removed");
    } catch (error) {
      showError({ title: "The question wasn't removed", error });
    } finally {
      setRemovingId(null);
    }
  }

  function updateOption(id: string, text: string) {
    setDraft((current) => ({ ...current, options: current.options.map((option) => (option.id === id ? { ...option, text } : option)) }));
  }

  function addOption() {
    setDraft((current) => {
      const nextId = OPTION_IDS.find((id) => !current.options.some((option) => option.id === id));
      return nextId ? { ...current, options: [...current.options, { id: nextId, text: "" }] } : current;
    });
  }

  function removeOption(id: string) {
    setDraft((current) => ({
      ...current,
      options: current.options.filter((option) => option.id !== id),
      correctAnswer: current.correctAnswer === id ? "" : current.correctAnswer,
    }));
  }

  async function addQuestion(event: FormEvent) {
    event.preventDefault();
    if (!assessment) return;
    setDraftError("");

    if (!draft.questionText.trim()) return setDraftError("Write the question first.");
    if (draft.questionType === "multiple_choice") {
      const filled = draft.options.filter((option) => option.text.trim());
      if (filled.length < 2) return setDraftError("Add at least two answer options.");
      if (!draft.correctAnswer || !filled.some((option) => option.id === draft.correctAnswer)) {
        return setDraftError("Select which option is correct.");
      }
    }
    if (draft.questionType === "true_false" && !draft.correctAnswer) return setDraftError("Choose True or False as the correct answer.");
    if (draft.questionType === "fill_in_the_gap" && !draft.correctAnswer.trim()) return setDraftError("Enter the correct answer.");

    setAdding(true);
    try {
      const payload = {
        questionText: draft.questionText.trim(),
        questionType: draft.questionType,
        options:
          draft.questionType === "multiple_choice"
            ? draft.options.filter((option) => option.text.trim())
            : draft.questionType === "true_false"
              ? [
                  { id: "true", text: "True" },
                  { id: "false", text: "False" },
                ]
              : [],
        correctAnswer: draft.correctAnswer.trim(),
        explanation: draft.explanation.trim() || undefined,
      };
      const res = await fetch(`/api/admin/assessments/${assessment._id}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.message ?? "The question couldn't be added.");
      }
      setAssessment((await res.json()) as Assessment);
      setDraft(newDraft(draft.questionType));
      toast.success("Question added");
    } catch (error) {
      showError({ title: "The question wasn't added", error });
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={saveSettings} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
          <Field label="Quiz title" htmlFor="quiz-title">
            <Input id="quiz-title" value={settings.title} onChange={(event) => setSettings((current) => ({ ...current, title: event.target.value }))} />
          </Field>
          <Field label="Pass mark (%)" htmlFor="quiz-pass-mark">
            <Input
              id="quiz-pass-mark"
              type="number"
              min={1}
              max={100}
              value={settings.passMark}
              onChange={(event) => setSettings((current) => ({ ...current, passMark: event.target.value }))}
            />
          </Field>
        </div>
        <Field label="Instructions" htmlFor="quiz-instructions" optional>
          <Textarea
            id="quiz-instructions"
            rows={2}
            placeholder="Choose the best answer for each question."
            value={settings.instructions}
            onChange={(event) => setSettings((current) => ({ ...current, instructions: event.target.value }))}
          />
        </Field>
        <CheckboxField
          label="Learners must pass to complete the lesson"
          description="Turn this off to make the quiz optional."
          checked={settings.isRequired}
          onChange={(event) => setSettings((current) => ({ ...current, isRequired: event.target.checked }))}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="danger-ghost" icon={<Trash />} loading={deleting} onClick={removeQuiz}>
            Delete quiz
          </Button>
          <Button type="submit" variant={settingsDirty ? "primary" : "secondary"} disabled={!settingsDirty} loading={savingSettings}>
            {settingsDirty ? "Save quiz settings" : "Settings saved"}
          </Button>
        </div>
      </form>

      <section aria-labelledby="quiz-questions-heading">
        <h3 id="quiz-questions-heading" className="text-sm font-semibold text-foreground">
          Questions <span className="font-normal text-muted-foreground">({questions.length})</span>
        </h3>
        {questions.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No questions yet. Add the first one below.</p>
        ) : (
          <ol className="mt-3 divide-y divide-border rounded-md border border-border">
            {questions.map((question, index) => (
              <li key={question._id} className="flex items-start gap-3 p-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold tabular-nums text-muted-foreground">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">{question.questionText}</p>
                  {question.questionType && <Badge className="mt-1.5">{typeLabels[question.questionType] ?? question.questionType}</Badge>}
                </div>
                <IconButton
                  size="sm"
                  variant="danger-ghost"
                  label="Remove question"
                  icon={<Trash />}
                  loading={removingId === question._id}
                  onClick={() => removeQuestion(question)}
                />
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="add-question-heading" className="rounded-lg border border-border bg-background p-4 sm:p-5">
        <h3 id="add-question-heading" className="text-sm font-semibold text-foreground">
          Add a question
        </h3>
        <form onSubmit={addQuestion} className="mt-4 space-y-4">
          <SegmentedControl
            label="Question type"
            value={draft.questionType}
            options={typeOptions}
            onChange={(questionType) => {
              setDraft(newDraft(questionType));
              setDraftError("");
            }}
          />

          <Field label="Question" htmlFor="draft-question">
            <Textarea
              id="draft-question"
              rows={2}
              placeholder="What does a learning rate control?"
              value={draft.questionText}
              onChange={(event) => setDraft((current) => ({ ...current, questionText: event.target.value }))}
            />
          </Field>

          {draft.questionType === "multiple_choice" && (
            <fieldset>
              <legend className="text-sm font-medium text-foreground">Answer options</legend>
              <p className="text-sm text-muted-foreground">Select the correct one.</p>
              <div className="mt-3 space-y-2">
                {draft.options.map((option) => (
                  <div key={option.id} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="draft-correct-option"
                      aria-label={`Option ${option.id.toUpperCase()} is correct`}
                      checked={draft.correctAnswer === option.id}
                      onChange={() => setDraft((current) => ({ ...current, correctAnswer: option.id }))}
                      className="size-4 shrink-0 cursor-pointer"
                    />
                    <span className="w-4 text-xs font-semibold uppercase text-muted-foreground">{option.id}</span>
                    <div className="min-w-0 flex-1">
                      <Input
                        aria-label={`Option ${option.id.toUpperCase()}`}
                        placeholder={`Option ${option.id.toUpperCase()}`}
                        value={option.text}
                        onChange={(event) => updateOption(option.id, event.target.value)}
                      />
                    </div>
                    {draft.options.length > 2 && (
                      <IconButton size="sm" label={`Remove option ${option.id.toUpperCase()}`} icon={<X />} onClick={() => removeOption(option.id)} />
                    )}
                  </div>
                ))}
              </div>
              {draft.options.length < OPTION_IDS.length && (
                <Button variant="ghost" size="sm" icon={<Plus />} className="mt-2" onClick={addOption}>
                  Add option
                </Button>
              )}
            </fieldset>
          )}

          {draft.questionType === "true_false" && (
            <fieldset>
              <legend className="text-sm font-medium text-foreground">Correct answer</legend>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                {["true", "false"].map((value) => (
                  <label
                    key={value}
                    className="flex cursor-pointer items-center gap-3 rounded-md border border-border bg-surface p-3 text-sm transition-colors hover:border-border-strong has-checked:border-primary has-checked:bg-primary-soft"
                  >
                    <input
                      type="radio"
                      name="draft-true-false"
                      checked={draft.correctAnswer === value}
                      onChange={() => setDraft((current) => ({ ...current, correctAnswer: value }))}
                      className="size-4 shrink-0 cursor-pointer"
                    />
                    <span className="text-foreground">{value === "true" ? "True" : "False"}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {draft.questionType === "fill_in_the_gap" && (
            <Field label="Correct answer" htmlFor="draft-answer" hint="Learners' answers are matched without regard to capital letters.">
              <Input
                id="draft-answer"
                value={draft.correctAnswer}
                onChange={(event) => setDraft((current) => ({ ...current, correctAnswer: event.target.value }))}
              />
            </Field>
          )}

          <Field label="Explanation" htmlFor="draft-explanation" optional hint="Shown to learners after they submit.">
            <Textarea
              id="draft-explanation"
              rows={2}
              value={draft.explanation}
              onChange={(event) => setDraft((current) => ({ ...current, explanation: event.target.value }))}
            />
          </Field>

          {draftError && <p className={cn("text-sm text-danger")}>{draftError}</p>}

          <Button type="submit" icon={<Plus />} loading={adding}>
            Add question
          </Button>
        </form>
      </section>
    </div>
  );
}
