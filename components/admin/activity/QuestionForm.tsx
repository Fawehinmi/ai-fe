"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, Input } from "@/components/ui";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import { QUESTION_KIND_LABELS, type ActivityQuestion, type QuestionInput, type QuestionKind, type QuestionOption } from "@/lib/api/activities";

const LETTERS = ["a", "b", "c", "d", "e", "f", "g", "h"];
const TRUE_FALSE: QuestionOption[] = [
  { id: "true", text: "True", isCorrect: true },
  { id: "false", text: "False", isCorrect: false },
];

function blankOptions(count = 4): QuestionOption[] {
  return LETTERS.slice(0, count).map((id, index) => ({ id, text: "", isCorrect: index === 0 }));
}

export function QuestionForm({
  initial,
  saving,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: ActivityQuestion;
  saving: boolean;
  submitLabel: string;
  onSubmit: (input: QuestionInput) => void;
  onCancel: () => void;
}) {
  const [type, setType] = useState<QuestionKind>(initial?.type ?? "single_choice");
  const [text, setText] = useState(initial?.text ?? "");
  const [options, setOptions] = useState<QuestionOption[]>(
    initial?.options?.length ? initial.options : initial?.type === "true_false" ? TRUE_FALSE : blankOptions()
  );
  const [accepted, setAccepted] = useState((initial?.acceptedAnswers ?? []).join("\n"));
  const [keywords, setKeywords] = useState((initial?.keywords ?? []).join(", "));
  const [points, setPoints] = useState(String(initial?.points ?? 1));
  const [explanation, setExplanation] = useState(initial?.explanation ?? "");

  const choice = type === "single_choice" || type === "multiple_choice" || type === "true_false";

  function changeType(next: QuestionKind) {
    if (next === "true_false") setOptions(TRUE_FALSE);
    else if ((next === "single_choice" || next === "multiple_choice") && (type === "true_false" || !choice)) setOptions(blankOptions());
    else if (next === "single_choice") {
      const first = options.findIndex((option) => option.isCorrect);
      setOptions(options.map((option, index) => ({ ...option, isCorrect: index === Math.max(first, 0) })));
    }
    setType(next);
  }

  function markCorrect(index: number) {
    setOptions((current) =>
      current.map((option, position) =>
        type === "multiple_choice" ? (position === index ? { ...option, isCorrect: !option.isCorrect } : option) : { ...option, isCorrect: position === index }
      )
    );
  }

  const acceptedList = accepted.split("\n").map((line) => line.trim()).filter(Boolean);
  const keywordList = keywords.split(",").map((word) => word.trim()).filter(Boolean);
  const filledOptions = options.filter((option) => option.text.trim());
  const ready =
    text.trim() &&
    Number(points) >= 0 &&
    (type === "single_choice"
      ? filledOptions.length >= 2 && filledOptions.filter((option) => option.isCorrect).length === 1
      : type === "multiple_choice"
        ? filledOptions.length >= 2 && filledOptions.some((option) => option.isCorrect)
        : type === "fill_gap"
          ? acceptedList.length > 0
          : true);

  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit({
      type,
      text: text.trim(),
      options: choice ? (type === "true_false" ? options : filledOptions) : [],
      acceptedAnswers: type === "fill_gap" || type === "short_answer" ? acceptedList : [],
      keywords: type === "short_answer" ? keywordList : [],
      points: Number(points) || 0,
      explanation: explanation.trim(),
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-md border border-border bg-surface p-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
        <Field label="Type" htmlFor="question-type">
          <SelectInput id="question-type" value={type} onChange={(event) => changeType(event.target.value as QuestionKind)}>
            {(Object.keys(QUESTION_KIND_LABELS) as QuestionKind[]).map((key) => (
              <option key={key} value={key}>
                {QUESTION_KIND_LABELS[key]}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Marks" htmlFor="question-points">
          <Input id="question-points" type="number" min={0} step="0.5" value={points} onChange={(event) => setPoints(event.target.value)} />
        </Field>
      </div>

      <Field label="Question" htmlFor="question-text">
        <TextArea id="question-text" rows={3} required value={text} onChange={(event) => setText(event.target.value)} />
      </Field>

      {type === "true_false" && (
        <fieldset className="flex gap-6">
          <legend className="mb-2 text-sm font-medium text-foreground">The statement is</legend>
          {TRUE_FALSE.map((option, index) => (
            <label key={option.id} className="flex items-center gap-2 text-sm">
              <input type="radio" name="tf-correct" className="size-4" checked={options[index]?.isCorrect ?? false} onChange={() => markCorrect(index)} />
              {option.text}
            </label>
          ))}
        </fieldset>
      )}

      {(type === "single_choice" || type === "multiple_choice") && (
        <fieldset className="space-y-2">
          <legend className="mb-1 text-sm font-medium text-foreground">
            Options, {type === "multiple_choice" ? "tick every correct one" : "choose the correct one"}
          </legend>
          {options.map((option, index) => (
            <div key={option.id} className="flex items-center gap-2">
              <input
                type={type === "multiple_choice" ? "checkbox" : "radio"}
                name="correct-option"
                aria-label={`Option ${option.id.toUpperCase()} is correct`}
                className="size-4 shrink-0"
                checked={option.isCorrect}
                onChange={() => markCorrect(index)}
              />
              <Input
                aria-label={`Option ${option.id.toUpperCase()}`}
                placeholder={`Option ${option.id.toUpperCase()}`}
                value={option.text}
                onChange={(event) => setOptions((current) => current.map((item, position) => (position === index ? { ...item, text: event.target.value } : item)))}
              />
              {options.length > 2 && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label={`Remove option ${option.id.toUpperCase()}`}
                  onClick={() =>
                    setOptions((current) => current.filter((_, position) => position !== index).map((item, position) => ({ ...item, id: LETTERS[position] })))
                  }
                >
                  Remove
                </Button>
              )}
            </div>
          ))}
          {options.length < LETTERS.length && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setOptions((current) => [...current, { id: LETTERS[current.length], text: "", isCorrect: false }])}
            >
              Add an option
            </Button>
          )}
        </fieldset>
      )}

      {(type === "fill_gap" || type === "short_answer") && (
        <Field
          label={type === "fill_gap" ? "Accepted answers, one per line" : "Accepted answers, one per line (optional)"}
          htmlFor="question-accepted"
          hint="Not case sensitive. Extra spaces are ignored."
        >
          <TextArea id="question-accepted" rows={3} value={accepted} onChange={(event) => setAccepted(event.target.value)} />
        </Field>
      )}

      {type === "short_answer" && (
        <Field
          label="Keywords, separated by commas (optional)"
          htmlFor="question-keywords"
          hint="Each keyword found earns its share of the marks. Leave answers and keywords empty to mark by hand."
        >
          <Input id="question-keywords" placeholder="gradient, loss, learning rate" value={keywords} onChange={(event) => setKeywords(event.target.value)} />
        </Field>
      )}

      {type === "long_answer" && <p className="text-sm text-muted-foreground">Long answers are marked by staff in the marking queue.</p>}

      <Field label="Explanation shown with the answer (optional)" htmlFor="question-explanation">
        <TextArea id="question-explanation" rows={2} value={explanation} onChange={(event) => setExplanation(event.target.value)} />
      </Field>

      <div className="flex gap-2">
        <Button type="submit" size="sm" loading={saving} disabled={!ready}>
          {submitLabel}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
