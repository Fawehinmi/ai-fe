"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import {
  Alert,
  Badge,
  Button,
  Card,
  CheckboxField,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  IconButton,
  Input,
  PageHeader,
  PageLoader,
  SegmentedControl,
  Select,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Textarea,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { Check, ListChecks, Pencil, Plus, Sparkles, Trash } from "@/components/ui/icons";
import {
  activateQuestion,
  createQuestion,
  deleteQuestion,
  generateQuestions,
  getQuestions,
  updateQuestion,
  type CreateQuestionPayload,
  type GradingStrategy,
  type PlacementQuestion,
  type QuestionOption,
  type QuestionType,
} from "@/lib/api/placement-questions";
import { cn, plural } from "@/lib/utils";

interface QuestionForm {
  questionText: string;
  questionType: QuestionType;
  options: QuestionOption[];
  correctAnswer: string;
  gradingStrategy: GradingStrategy;
  explanation: string;
  difficultyEstimate: string;
  isActive: boolean;
}

const blankOptions = (): QuestionOption[] => ["a", "b", "c", "d"].map((id) => ({ id, text: "", isCorrect: false }));

const emptyForm = (): QuestionForm => ({
  questionText: "",
  questionType: "multiple_choice",
  options: blankOptions(),
  correctAnswer: "",
  gradingStrategy: "exact",
  explanation: "",
  difficultyEstimate: "3",
  isActive: true,
});

const typeOptions = [
  { value: "multiple_choice", label: "Multiple choice" },
  { value: "fill_in_the_gap", label: "Fill in the gap" },
] as const;

const typeLabels: Record<QuestionType, string> = { multiple_choice: "Multiple choice", fill_in_the_gap: "Fill in the gap" };
const gradingLabels: Record<GradingStrategy, string> = { exact: "Exact match", fuzzy: "Close match", ai: "Graded by AI" };

interface QuestionBankProps {
  /** Level or skill id the questions belong to */
  ownerId: string;
  title: string;
  description?: string;
  back: { href: string; label: string };
  meta?: ReactNode;
  /** Used in the AI dialog, e.g. "the Beginner level" */
  aiSubject: string;
  emptyDescription: string;
}

/** Shared question bank for level placement questions and skill pre-test questions. */
export function QuestionBank({ ownerId, title, description, back, meta, aiSubject, emptyDescription }: QuestionBankProps) {
  const confirm = useConfirm();
  const showError = useErrorDialog();

  const [questions, setQuestions] = useState<PlacementQuestion[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<PlacementQuestion | null>(null);
  const [form, setForm] = useState<QuestionForm>(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiCount, setAiCount] = useState("5");
  const [aiTypes, setAiTypes] = useState<QuestionType[]>(["multiple_choice"]);
  const [generating, setGenerating] = useState(false);
  const [review, setReview] = useState<PlacementQuestion[]>([]);

  const load = useCallback(async () => {
    try {
      setQuestions(await getQuestions(ownerId));
    } catch {
      setFailed(true);
    }
  }, [ownerId]);

  useEffect(() => {
    load();
  }, [load]);

  function replaceQuestion(updated: PlacementQuestion) {
    setQuestions((current) => (current ?? []).map((item) => (item._id === updated._id ? updated : item)));
  }

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setFormError("");
    setEditorOpen(true);
  }

  function openEdit(question: PlacementQuestion) {
    setEditing(question);
    setForm({
      questionText: question.questionText,
      questionType: question.questionType,
      options: question.options?.length > 0 ? question.options : blankOptions(),
      correctAnswer: question.correctAnswer ?? "",
      gradingStrategy: question.gradingStrategy ?? "exact",
      explanation: question.explanation ?? "",
      difficultyEstimate: String(question.difficultyEstimate ?? 3),
      isActive: question.isActive,
    });
    setFormError("");
    setEditorOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setFormError("");
    if (form.questionType === "multiple_choice" && !form.options.some((option) => option.isCorrect)) {
      setFormError("Mark the correct answer by selecting its circle.");
      return;
    }
    setSaving(true);
    const payload: CreateQuestionPayload = {
      levelId: ownerId,
      questionText: form.questionText.trim(),
      questionType: form.questionType,
      options: form.questionType === "multiple_choice" ? form.options : [],
      correctAnswer: form.questionType === "fill_in_the_gap" ? form.correctAnswer.trim() : undefined,
      gradingStrategy: form.questionType === "fill_in_the_gap" ? form.gradingStrategy : undefined,
      explanation: form.explanation.trim() || undefined,
      difficultyEstimate: parseInt(form.difficultyEstimate, 10) || 3,
      isActive: form.isActive,
    };
    try {
      if (editing) {
        const { levelId: owner, ...update } = payload;
        void owner;
        replaceQuestion(await updateQuestion(editing._id, update));
        toast.success("Question saved");
      } else {
        const created = await createQuestion(payload);
        setQuestions((current) => [created, ...(current ?? [])]);
        toast.success("Question created");
      }
      setEditorOpen(false);
    } catch (error) {
      showError({ title: editing ? "The question wasn't saved" : "The question wasn't created", error });
    } finally {
      setSaving(false);
    }
  }

  async function remove(question: PlacementQuestion) {
    const confirmed = await confirm({
      title: "Delete this question?",
      description: question.questionText,
      confirmLabel: "Delete question",
      tone: "danger",
    });
    if (!confirmed) return;
    setBusyId(question._id);
    try {
      await deleteQuestion(question._id);
      setQuestions((current) => (current ?? []).filter((item) => item._id !== question._id));
      setReview((current) => current.filter((item) => item._id !== question._id));
      toast.success("Question deleted");
    } catch (error) {
      showError({ title: "The question wasn't deleted", error });
    } finally {
      setBusyId(null);
    }
  }

  async function activate(question: PlacementQuestion) {
    setBusyId(question._id);
    try {
      const updated = await activateQuestion(question._id);
      replaceQuestion(updated);
      setReview((current) => current.filter((item) => item._id !== question._id));
      toast.success("Question activated");
    } catch (error) {
      showError({ title: "The question wasn't activated", error });
    } finally {
      setBusyId(null);
    }
  }

  async function generate(event: FormEvent) {
    event.preventDefault();
    if (aiTypes.length === 0) return;
    setGenerating(true);
    try {
      const generated = await generateQuestions({
        levelId: ownerId,
        count: Math.min(20, Math.max(1, parseInt(aiCount, 10) || 5)),
        questionTypes: aiTypes,
      });
      setReview(generated);
      setQuestions((current) => {
        const existing = new Set((current ?? []).map((item) => item._id));
        return [...generated.filter((item) => !existing.has(item._id)), ...(current ?? [])];
      });
      toast.success(`${plural(generated.length, "question")} generated`);
    } catch (error) {
      showError({ title: "Questions weren't generated", error });
    } finally {
      setGenerating(false);
    }
  }

  const total = questions?.length ?? 0;
  const active = questions?.filter((question) => question.isActive).length ?? 0;

  return (
    <>
      <PageHeader
        back={back}
        title={title}
        description={description}
        meta={
          <>
            {meta}
            <Badge>{plural(total, "question")}</Badge>
            <Badge tone="success">{active} active</Badge>
            {total - active > 0 && <Badge tone="warning">{total - active} inactive</Badge>}
          </>
        }
        actions={
          <>
            <Button variant="secondary" icon={<Sparkles />} onClick={() => setAiOpen(true)}>
              Generate with AI
            </Button>
            <Button icon={<Plus />} onClick={openCreate}>
              Add question
            </Button>
          </>
        }
      />

      {failed ? (
        <Card>
          <ErrorState
            title="Questions didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      ) : !questions ? (
        <PageLoader />
      ) : questions.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ListChecks className="size-5" />}
            title="No questions yet"
            description={emptyDescription}
            action={
              <>
                <Button icon={<Plus />} onClick={openCreate}>
                  Add question
                </Button>
                <Button variant="secondary" icon={<Sparkles />} onClick={() => setAiOpen(true)}>
                  Generate with AI
                </Button>
              </>
            }
          />
        </Card>
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>Question</TH>
              <TH>Type</TH>
              <TH>Difficulty</TH>
              <TH>Status</TH>
              <TH align="right">
                <span className="sr-only">Actions</span>
              </TH>
            </tr>
          </THead>
          <TBody>
            {questions.map((question) => (
              <TR key={question._id}>
                <TD>
                  <p className="line-clamp-2 max-w-xl font-medium text-foreground">{question.questionText}</p>
                  {question.explanation && <p className="mt-0.5 line-clamp-1 max-w-xl text-sm text-muted-foreground">{question.explanation}</p>}
                </TD>
                <TD label="Type">
                  <Badge>{typeLabels[question.questionType] ?? question.questionType}</Badge>
                </TD>
                <TD label="Difficulty">
                  <Difficulty value={question.difficultyEstimate} />
                </TD>
                <TD label="Status">
                  {question.isActive ? (
                    <Badge tone="success" dot>
                      Active
                    </Badge>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Badge tone="warning" dot>
                        Inactive
                      </Badge>
                      <Button size="sm" variant="ghost" disabled={busyId === question._id} onClick={() => activate(question)}>
                        Activate
                      </Button>
                    </span>
                  )}
                </TD>
                <TD>
                  <div className="flex items-center justify-end gap-1 pt-2 md:pt-0">
                    <IconButton label="Edit question" icon={<Pencil />} onClick={() => openEdit(question)} />
                    <IconButton
                      label="Delete question"
                      variant="danger-ghost"
                      icon={<Trash />}
                      loading={busyId === question._id}
                      onClick={() => remove(question)}
                    />
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}

      {/* Create and edit */}
      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        dismissible={!saving}
        placement="right"
        size="lg"
        title={editing ? "Edit question" : "New question"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditorOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="question-form" loading={saving}>
              {editing ? "Save changes" : "Create question"}
            </Button>
          </>
        }
      >
        <form id="question-form" onSubmit={save} className="space-y-5">
          <SegmentedControl
            label="Question type"
            value={form.questionType}
            options={typeOptions}
            onChange={(questionType) => setForm((current) => ({ ...current, questionType }))}
          />

          <Field label="Question" htmlFor="question-text">
            <Textarea
              id="question-text"
              required
              rows={3}
              placeholder="Write the question"
              value={form.questionText}
              onChange={(event) => setForm((current) => ({ ...current, questionText: event.target.value }))}
              data-autofocus=""
            />
          </Field>

          {form.questionType === "multiple_choice" ? (
            <fieldset>
              <legend className="text-sm font-medium text-foreground">Options</legend>
              <p className="text-sm text-muted-foreground">Select the circle next to the correct answer.</p>
              <div className="mt-3 space-y-2">
                {form.options.map((option, index) => (
                  <div key={option.id} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="question-correct"
                      aria-label={`Option ${option.id.toUpperCase()} is correct`}
                      checked={option.isCorrect}
                      onChange={() =>
                        setForm((current) => ({
                          ...current,
                          options: current.options.map((item, itemIndex) => ({ ...item, isCorrect: itemIndex === index })),
                        }))
                      }
                      className="size-4 shrink-0 cursor-pointer"
                    />
                    <span className="w-4 text-xs font-semibold uppercase text-muted-foreground">{option.id}</span>
                    <div className="min-w-0 flex-1">
                      <Input
                        required
                        aria-label={`Option ${option.id.toUpperCase()}`}
                        placeholder={`Option ${option.id.toUpperCase()}`}
                        value={option.text}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            options: current.options.map((item, itemIndex) => (itemIndex === index ? { ...item, text: event.target.value } : item)),
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </fieldset>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Correct answer" htmlFor="question-answer">
                <Input
                  id="question-answer"
                  required
                  value={form.correctAnswer}
                  onChange={(event) => setForm((current) => ({ ...current, correctAnswer: event.target.value }))}
                />
              </Field>
              <Field label="Grading" htmlFor="question-grading">
                <Select
                  id="question-grading"
                  value={form.gradingStrategy}
                  onChange={(event) => setForm((current) => ({ ...current, gradingStrategy: event.target.value as GradingStrategy }))}
                >
                  {(Object.keys(gradingLabels) as GradingStrategy[]).map((value) => (
                    <option key={value} value={value}>
                      {gradingLabels[value]}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Difficulty" htmlFor="question-difficulty">
              <Select
                id="question-difficulty"
                value={form.difficultyEstimate}
                onChange={(event) => setForm((current) => ({ ...current, difficultyEstimate: event.target.value }))}
              >
                {["1", "2", "3", "4", "5"].map((value) => (
                  <option key={value} value={value}>
                    {value === "1" ? "1 (easiest)" : value === "5" ? "5 (hardest)" : value}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label="Explanation" htmlFor="question-explanation" optional hint="Shown to learners after they submit.">
            <Textarea
              id="question-explanation"
              rows={2}
              value={form.explanation}
              onChange={(event) => setForm((current) => ({ ...current, explanation: event.target.value }))}
            />
          </Field>

          <CheckboxField
            label="Active"
            description="Only active questions are shown to learners."
            checked={form.isActive}
            onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))}
          />

          {formError && <p className="text-sm text-danger">{formError}</p>}
        </form>
      </Dialog>

      {/* AI generation and review */}
      <Dialog
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        dismissible={!generating}
        size="lg"
        title="Generate questions with AI"
        description={`For ${aiSubject}. Review each question before learners see it.`}
        footer={
          review.length > 0 ? (
            <>
              <Button variant="secondary" onClick={() => setReview([])}>
                Generate more
              </Button>
              <Button onClick={() => setAiOpen(false)}>Done</Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setAiOpen(false)} disabled={generating}>
                Cancel
              </Button>
              <Button type="submit" form="ai-form" icon={<Sparkles />} loading={generating} disabled={aiTypes.length === 0}>
                Generate
              </Button>
            </>
          )
        }
      >
        {review.length > 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {plural(review.length, "question")} waiting for review. Activated questions go live. Discarded ones are deleted.
            </p>
            {review.map((question) => (
              <div key={question._id} className="rounded-md border border-border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{typeLabels[question.questionType] ?? question.questionType}</Badge>
                  <Difficulty value={question.difficultyEstimate} />
                </div>
                <p className="mt-2 text-sm font-medium text-foreground">{question.questionText}</p>
                {question.questionType === "multiple_choice" && question.options?.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {question.options.map((option) => (
                      <li
                        key={option.id}
                        className={cn(
                          "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm",
                          option.isCorrect ? "bg-success-soft text-foreground" : "bg-muted text-muted-foreground"
                        )}
                      >
                        <span className="w-4 text-xs font-semibold uppercase">{option.id}</span>
                        <span className="min-w-0 flex-1">{option.text}</span>
                        {option.isCorrect && (
                          <>
                            <Check className="text-success" />
                            <span className="sr-only">Correct answer</span>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {question.questionType === "fill_in_the_gap" && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Answer: <span className="font-medium text-foreground">{question.correctAnswer}</span> ({gradingLabels[question.gradingStrategy] ?? question.gradingStrategy})
                  </p>
                )}
                {question.explanation && <p className="mt-2 text-sm text-muted-foreground">{question.explanation}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" icon={<Check />} disabled={busyId === question._id} onClick={() => activate(question)}>
                    Activate
                  </Button>
                  <Button size="sm" variant="danger-ghost" icon={<Trash />} disabled={busyId === question._id} onClick={() => remove(question)}>
                    Discard
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <form id="ai-form" onSubmit={generate} className="space-y-5">
            <Field label="Number of questions" htmlFor="ai-count" hint="Between 1 and 20.">
              <div className="w-28">
                <Input id="ai-count" type="number" min={1} max={20} value={aiCount} onChange={(event) => setAiCount(event.target.value)} />
              </div>
            </Field>
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium text-foreground">Question types</legend>
              {typeOptions.map((option) => (
                <CheckboxField
                  key={option.value}
                  label={option.label}
                  checked={aiTypes.includes(option.value)}
                  onChange={(event) =>
                    setAiTypes((current) => (event.target.checked ? [...current, option.value] : current.filter((type) => type !== option.value)))
                  }
                />
              ))}
            </fieldset>
            {aiTypes.length === 0 && <p className="text-sm text-danger">Choose at least one question type.</p>}
            <Alert tone="info">Generated questions start inactive, so learners won&apos;t see them until you activate them.</Alert>
          </form>
        )}
      </Dialog>
    </>
  );
}

function Difficulty({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`Difficulty ${value} of 5`} className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((step) => (
        <span key={step} className={cn("size-1.5 rounded-full", step <= value ? "bg-primary" : "bg-border-strong")} />
      ))}
    </span>
  );
}
