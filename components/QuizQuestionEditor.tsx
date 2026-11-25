"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  getAssessment,
  updateAssessment,
  deleteAssessment,
  addQuestionsToAssessment,
  removeQuestionFromAssessment,
  type Assessment,
  type UpdateAssessmentPayload,
} from "@/lib/api/assessments";

// ── Types ────────────────────────────────────────────────────────────
type QuestionType = "multiple_choice" | "true_false" | "fill_in_the_gap";

interface QuestionOption {
  id: string;
  text: string;
}

interface DraftQuestion {
  questionText: string;
  questionType: QuestionType;
  options: QuestionOption[];
  correctAnswer: string;
  explanation?: string;
}

const EMPTY_DRAFT: DraftQuestion = {
  questionText: "",
  questionType: "multiple_choice",
  options: [
    { id: "a", text: "" },
    { id: "b", text: "" },
    { id: "c", text: "" },
    { id: "d", text: "" },
  ],
  correctAnswer: "",
  explanation: "",
};

interface QuizQuestionEditorProps {
  lessonId: string;
  assessmentId: string;
  onDelete?: () => void;
}

export default function QuizQuestionEditor({
  lessonId,
  assessmentId,
  onDelete,
}: QuizQuestionEditorProps) {
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Settings form
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [passMark, setPassMark] = useState(80);
  const [isRequired, setIsRequired] = useState(true);
  const [settingsDirty, setSettingsDirty] = useState(false);

  // Question composer
  const [draft, setDraft] = useState<DraftQuestion>({ ...EMPTY_DRAFT });
  const [addingQuestion, setAddingQuestion] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, [assessmentId]);

  async function load() {
    setLoading(true);
    try {
      const asmt = await getAssessment(lessonId);
      if (asmt) {
        setAssessment(asmt);
        setTitle(asmt.title);
        setInstructions(asmt.instructions ?? "");
        setPassMark(asmt.passMark);
        setIsRequired(asmt.isRequired);
      }
    } catch {
      toast.error("Failed to load quiz");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveSettings() {
    if (!assessment) return;
    setSaving(true);
    try {
      const payload: UpdateAssessmentPayload = {
        title: title.trim() || assessment.title,
        instructions: instructions.trim() || undefined,
        passMark,
        isRequired,
      };
      const updated = await updateAssessment(assessment._id, payload);
      setAssessment(updated);
      setSettingsDirty(false);
      toast.success("Quiz settings saved");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAssessment() {
    if (!assessment) return;
    if (!confirm("Delete this quiz and all its questions? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await deleteAssessment(assessment._id);
      toast.success("Quiz deleted");
      onDelete?.();
    } catch {
      toast.error("Failed to delete quiz");
      setDeleting(false);
    }
  }

  function resetDraft() {
    setDraft({ ...EMPTY_DRAFT });
  }

  function updateDraftOption(id: string, text: string) {
    setDraft((prev) => ({
      ...prev,
      options: prev.options.map((o) => (o.id === id ? { ...o, text } : o)),
    }));
  }

  function addOption() {
    const ids = ["a", "b", "c", "d", "e", "f"];
    const nextId = ids[draft.options.length] ?? String(draft.options.length);
    setDraft((prev) => ({
      ...prev,
      options: [...prev.options, { id: nextId, text: "" }],
    }));
  }

  function removeOption(id: string) {
    setDraft((prev) => ({
      ...prev,
      options: prev.options.filter((o) => o.id !== id),
      correctAnswer: prev.correctAnswer === id ? "" : prev.correctAnswer,
    }));
  }

  async function handleAddQuestion() {
    if (!assessment) return;
    if (!draft.questionText.trim()) {
      toast.error("Question text is required");
      return;
    }
    if (draft.questionType === "multiple_choice") {
      const filled = draft.options.filter((o) => o.text.trim());
      if (filled.length < 2) {
        toast.error("Add at least 2 answer options");
        return;
      }
      if (!draft.correctAnswer) {
        toast.error("Select the correct answer");
        return;
      }
    }
    if (draft.questionType === "true_false" && !draft.correctAnswer) {
      toast.error("Select the correct answer (True/False)");
      return;
    }
    if (draft.questionType === "fill_in_the_gap" && !draft.correctAnswer.trim()) {
      toast.error("Enter the correct answer");
      return;
    }

    setAddingQuestion(true);
    try {
      // Build question object — backend expects a full question object in a "questions" payload
      // We POST question data to the backend's assessments/{id}/questions endpoint
      const questionPayload = {
        questionText: draft.questionText.trim(),
        questionType: draft.questionType,
        options:
          draft.questionType === "multiple_choice"
            ? draft.options.filter((o) => o.text.trim())
            : draft.questionType === "true_false"
            ? [
                { id: "true", text: "True" },
                { id: "false", text: "False" },
              ]
            : [],
        correctAnswer: draft.correctAnswer,
        explanation: draft.explanation?.trim() || undefined,
      };

      const res = await fetch(`/api/admin/assessments/${assessment._id}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(questionPayload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message ?? "Failed to add question");
      }
      const updated: Assessment = await res.json();
      setAssessment(updated);
      resetDraft();
      toast.success("Question added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add question");
    } finally {
      setAddingQuestion(false);
    }
  }

  async function handleRemoveQuestion(questionId: string) {
    if (!assessment) return;
    setRemovingId(questionId);
    try {
      const updated = await removeQuestionFromAssessment(assessment._id, questionId);
      setAssessment(updated);
      toast.success("Question removed");
    } catch {
      toast.error("Failed to remove question");
    } finally {
      setRemovingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="w-5 h-5 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
      </div>
    );
  }

  if (!assessment) return null;

  const questions: any[] = assessment.questions ?? [];

  return (
    <div className="space-y-6">
      {/* Settings card */}
      <div className="p-5 bg-slate-900/60 border border-slate-800/60 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-white text-sm">Quiz Settings</h3>
          <button
            onClick={handleDeleteAssessment}
            disabled={deleting}
            className="text-xs text-red-400 hover:text-red-300 transition-colors disabled:opacity-50"
          >
            {deleting ? "Deleting…" : "Delete Quiz"}
          </button>
        </div>

        <div>
          <label className="form-label">Quiz Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setSettingsDirty(true); }}
            className="admin-input"
          />
        </div>

        <div>
          <label className="form-label">Instructions (optional)</label>
          <textarea
            value={instructions}
            onChange={(e) => { setInstructions(e.target.value); setSettingsDirty(true); }}
            rows={2}
            placeholder="e.g. Choose the best answer for each question."
            className="admin-input resize-none"
          />
        </div>

        <div>
          <label className="form-label">Pass Mark (%)</label>
          <input
            type="number"
            min={1}
            max={100}
            value={passMark}
            onChange={(e) => { setPassMark(Number(e.target.value)); setSettingsDirty(true); }}
            className="admin-input"
          />
        </div>

        <label className="flex items-center gap-3 p-3 bg-slate-800/40 border border-slate-700/50 rounded-xl cursor-pointer hover:bg-slate-800/60 transition-colors">
          <input
            type="checkbox"
            checked={isRequired}
            onChange={(e) => { setIsRequired(e.target.checked); setSettingsDirty(true); }}
            className="w-4 h-4 rounded border-slate-600 bg-slate-900 text-brand-500 focus:ring-brand-500 focus:ring-offset-slate-900"
          />
          <div>
            <div className="text-sm font-bold text-white">Required to complete lesson</div>
            <div className="text-xs text-slate-400">Students must pass to mark lesson complete</div>
          </div>
        </label>

        <button
          onClick={handleSaveSettings}
          disabled={saving || !settingsDirty}
          className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
            settingsDirty
              ? "bg-brand-600 hover:bg-brand-500 text-white shadow-[0_4px_16px_rgba(37,99,235,0.3)]"
              : "bg-slate-800 text-slate-400"
          } disabled:opacity-50`}
        >
          {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
          {saving ? "Saving…" : settingsDirty ? "Save Settings" : "Saved"}
        </button>
      </div>

      {/* Existing questions */}
      <div className="p-5 bg-slate-900/60 border border-slate-800/60 rounded-2xl space-y-3">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-bold text-white text-sm">
            Questions{" "}
            <span className="text-slate-500 font-normal ml-1">({questions.length})</span>
          </h3>
        </div>

        {questions.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-4">
            No questions yet — add one below.
          </p>
        ) : (
          <div className="space-y-2">
            {questions.map((q: any, i: number) => (
              <div
                key={q._id}
                className="flex items-start gap-3 p-3 bg-slate-800/40 border border-slate-700/50 rounded-xl"
              >
                <span className="w-6 h-6 rounded-lg bg-slate-700 text-slate-400 text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-medium leading-snug">{q.questionText}</p>
                  <p className="text-xs text-slate-500 mt-0.5 capitalize">
                    {q.questionType?.replace(/_/g, " ")}
                  </p>
                </div>
                <button
                  onClick={() => handleRemoveQuestion(q._id)}
                  disabled={removingId === q._id}
                  className="text-slate-600 hover:text-red-400 transition-colors disabled:opacity-40 p-1 shrink-0"
                  title="Remove question"
                >
                  {removingId === q._id ? (
                    <span className="w-4 h-4 border border-slate-500 border-t-red-400 rounded-full animate-spin inline-block" />
                  ) : (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
                    </svg>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add question composer */}
      <div className="p-5 bg-slate-900/60 border border-slate-800/60 rounded-2xl space-y-4">
        <h3 className="font-bold text-white text-sm">Add Question</h3>

        {/* Question type */}
        <div>
          <label className="form-label">Question Type</label>
          <select
            value={draft.questionType}
            onChange={(e) =>
              setDraft({ ...EMPTY_DRAFT, questionType: e.target.value as QuestionType })
            }
            className="admin-input"
          >
            <option value="multiple_choice">Multiple Choice</option>
            <option value="true_false">True / False</option>
            <option value="fill_in_the_gap">Fill in the Gap</option>
          </select>
        </div>

        {/* Question text */}
        <div>
          <label className="form-label">Question</label>
          <textarea
            value={draft.questionText}
            onChange={(e) => setDraft((p) => ({ ...p, questionText: e.target.value }))}
            rows={2}
            placeholder="e.g. What is the main purpose of React hooks?"
            className="admin-input resize-none"
          />
        </div>

        {/* Multiple choice options */}
        {draft.questionType === "multiple_choice" && (
          <div className="space-y-2">
            <label className="form-label">Answer Options</label>
            {draft.options.map((opt) => (
              <div key={opt.id} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correct"
                  value={opt.id}
                  checked={draft.correctAnswer === opt.id}
                  onChange={() => setDraft((p) => ({ ...p, correctAnswer: opt.id }))}
                  className="w-4 h-4 text-brand-500 bg-slate-900 border-slate-600 focus:ring-brand-500"
                  title="Mark as correct"
                />
                <span className="text-xs font-bold text-slate-500 w-5 uppercase">{opt.id}</span>
                <input
                  type="text"
                  value={opt.text}
                  onChange={(e) => updateDraftOption(opt.id, e.target.value)}
                  placeholder={`Option ${opt.id.toUpperCase()}`}
                  className="admin-input flex-1"
                />
                {draft.options.length > 2 && (
                  <button
                    onClick={() => removeOption(opt.id)}
                    className="text-slate-600 hover:text-red-400 transition-colors"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
            <p className="text-xs text-slate-500">Select the radio button for the correct answer.</p>
            {draft.options.length < 6 && (
              <button
                onClick={addOption}
                className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
              >
                + Add option
              </button>
            )}
          </div>
        )}

        {/* True / False */}
        {draft.questionType === "true_false" && (
          <div>
            <label className="form-label">Correct Answer</label>
            <div className="flex gap-3">
              {["true", "false"].map((val) => (
                <button
                  key={val}
                  onClick={() => setDraft((p) => ({ ...p, correctAnswer: val }))}
                  className={`flex-1 py-2.5 rounded-xl border text-sm font-bold capitalize transition-colors ${
                    draft.correctAnswer === val
                      ? "border-brand-500 bg-brand-500/10 text-white"
                      : "border-slate-700 text-slate-400 hover:border-slate-600"
                  }`}
                >
                  {val === "true" ? "✓ True" : "✕ False"}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Fill in the gap */}
        {draft.questionType === "fill_in_the_gap" && (
          <div>
            <label className="form-label">Correct Answer</label>
            <input
              type="text"
              value={draft.correctAnswer}
              onChange={(e) => setDraft((p) => ({ ...p, correctAnswer: e.target.value }))}
              placeholder="Exact answer (case-insensitive)"
              className="admin-input"
            />
          </div>
        )}

        {/* Explanation */}
        <div>
          <label className="form-label">Explanation (optional)</label>
          <textarea
            value={draft.explanation ?? ""}
            onChange={(e) => setDraft((p) => ({ ...p, explanation: e.target.value }))}
            rows={2}
            placeholder="Shown to students after they answer."
            className="admin-input resize-none"
          />
        </div>

        <button
          onClick={handleAddQuestion}
          disabled={addingQuestion}
          className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold transition-colors shadow-[0_4px_16px_rgba(37,99,235,0.3)] disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {addingQuestion && (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          )}
          {addingQuestion ? "Adding…" : "+ Add Question"}
        </button>
      </div>
    </div>
  );
}
