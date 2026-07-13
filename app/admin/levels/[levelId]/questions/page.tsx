"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { getLevel, type LearnerLevel } from "@/lib/api/learner-levels";
import {
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  activateQuestion,
  generateQuestions,
  type PlacementQuestion,
  type QuestionType,
  type GradingStrategy,
  type QuestionOption,
  type CreateQuestionPayload,
} from "@/lib/api/placement-questions";
import { PopConfirm } from "@/components/PopConfirm";

// ─── Types ────────────────────────────────────────────────────────────────────
type Panel = "list" | "form" | "ai";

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

const EMPTY_FORM: QuestionForm = {
  questionText: "",
  questionType: "multiple_choice",
  options: [
    { id: "a", text: "", isCorrect: false },
    { id: "b", text: "", isCorrect: false },
    { id: "c", text: "", isCorrect: false },
    { id: "d", text: "", isCorrect: false },
  ],
  correctAnswer: "",
  gradingStrategy: "exact",
  explanation: "",
  difficultyEstimate: "3",
  isActive: true,
};

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function QuestionsPage() {
  const { levelId } = useParams<{ levelId: string }>();
  const [level, setLevel] = useState<LearnerLevel | null>(null);
  const [questions, setQuestions] = useState<PlacementQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [panel, setPanel] = useState<Panel>("list");
  const [editingQ, setEditingQ] = useState<PlacementQuestion | null>(null);
  const [form, setForm] = useState<QuestionForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // AI state
  const [aiCount, setAiCount] = useState("5");
  const [aiTypes, setAiTypes] = useState<QuestionType[]>(["multiple_choice"]);
  const [generating, setGenerating] = useState(false);
  const [aiPreview, setAiPreview] = useState<(PlacementQuestion & { _discarded?: boolean })[]>([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [lvl, qs] = await Promise.all([getLevel(levelId), getQuestions(levelId)]);
      setLevel(lvl);
      setQuestions(qs);
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [levelId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Form helpers ──────────────────────────────────────────────────────────
  function openCreate() {
    setEditingQ(null);
    setForm({ ...EMPTY_FORM });
    setPanel("form");
  }

  function openEdit(q: PlacementQuestion) {
    setEditingQ(q);
    setForm({
      questionText: q.questionText,
      questionType: q.questionType,
      options:
        q.options?.length > 0
          ? q.options
          : [
              { id: "a", text: "", isCorrect: false },
              { id: "b", text: "", isCorrect: false },
              { id: "c", text: "", isCorrect: false },
              { id: "d", text: "", isCorrect: false },
            ],
      correctAnswer: q.correctAnswer ?? "",
      gradingStrategy: q.gradingStrategy ?? "exact",
      explanation: q.explanation ?? "",
      difficultyEstimate: String(q.difficultyEstimate ?? 3),
      isActive: q.isActive,
    });
    setPanel("form");
  }

  function cancelForm() {
    setEditingQ(null);
    setForm(EMPTY_FORM);
    setPanel("list");
  }

  function setOptionText(idx: number, text: string) {
    setForm((f) => {
      const options = [...f.options];
      options[idx] = { ...options[idx], text };
      return { ...f, options };
    });
  }

  function setOptionCorrect(idx: number) {
    setForm((f) => ({
      ...f,
      options: f.options.map((o, i) => ({ ...o, isCorrect: i === idx })),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload: CreateQuestionPayload = {
      levelId,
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
      if (editingQ) {
        const { levelId: _lvl, ...updatePayload } = payload;
        void _lvl;
        const updated = await updateQuestion(editingQ._id, updatePayload);
        setQuestions((prev) => prev.map((q) => (q._id === updated._id ? updated : q)));
        toast.success("Question updated");
      } else {
        const created = await createQuestion(payload);
        setQuestions((prev) => [created, ...prev]);
        toast.success("Question created");
      }
      cancelForm();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteQuestion(id);
      setQuestions((prev) => prev.filter((q) => q._id !== id));
      toast.success("Question deleted");
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleActivate(q: PlacementQuestion) {
    try {
      const updated = await activateQuestion(q._id);
      setQuestions((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));
      toast.success("Question activated");
    } catch {
      toast.error("Failed to activate");
    }
  }

  // ── AI helpers ────────────────────────────────────────────────────────────
  async function handleGenerate() {
    if (aiTypes.length === 0) {
      toast.error("Select at least one question type");
      return;
    }
    setGenerating(true);
    try {
      const generated = await generateQuestions({
        levelId,
        count: parseInt(aiCount, 10) || 5,
        questionTypes: aiTypes,
      });
      setAiPreview(generated);
      toast.success(`${generated.length} question(s) generated — review below`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  }

  async function handleApprove(q: PlacementQuestion & { _discarded?: boolean }) {
    try {
      const activated = await activateQuestion(q._id);
      setQuestions((prev) => {
        const existing = prev.find((p) => p._id === activated._id);
        if (existing) return prev.map((p) => (p._id === activated._id ? activated : p));
        return [activated, ...prev];
      });
      setAiPreview((prev) => prev.filter((p) => p._id !== q._id));
      toast.success("Question approved and activated");
    } catch {
      toast.error("Failed to approve");
    }
  }

  function handleDiscard(q: PlacementQuestion) {
    setAiPreview((prev) => prev.filter((p) => p._id !== q._id));
    // also delete from DB silently
    deleteQuestion(q._id).catch(() => {});
    toast("Question discarded");
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/admin/levels" className="hover:text-brand-400 transition-colors">
          Learner Levels
        </Link>
        <ChevronRight />
        <span className="text-slate-300 font-medium">{level?.name ?? levelId}</span>
        <ChevronRight />
        <span className="text-slate-400">Questions</span>
      </nav>

      {/* Page header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {level?.name} — Question Bank
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-xl">{level?.description}</p>
          <div className="flex items-center gap-3 mt-3">
            <StatBadge
              label="Total"
              value={questions.length}
              color="slate"
            />
            <StatBadge
              label="Active"
              value={questions.filter((q) => q.isActive).length}
              color="emerald"
            />
            <StatBadge
              label="Inactive"
              value={questions.filter((q) => !q.isActive).length}
              color="amber"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            id="open-ai-panel-btn"
            onClick={() => setPanel(panel === "ai" ? "list" : "ai")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              panel === "ai"
                ? "bg-indigo-600 text-white shadow-[0_4px_16px_rgba(99,102,241,0.35)]"
                : "border border-indigo-500/30 text-indigo-400 hover:bg-indigo-600/10"
            }`}
          >
            <SparklesIcon />
            Generate with AI
          </button>
          <button
            id="add-question-btn"
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-all duration-200 shadow-[0_4px_16px_rgba(37,99,235,0.35)] hover:scale-[1.02] active:scale-[0.98]"
          >
            <PlusIcon />
            Add Question
          </button>
        </div>
      </div>

      {/* ── AI PANEL ─────────────────────────────────────────────────────── */}
      {panel === "ai" && (
        <div className="rounded-2xl border border-indigo-500/25 bg-indigo-950/20 backdrop-blur-sm p-6 space-y-6 animate-slide-up">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
              <SparklesIcon className="text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">AI Question Generation</h2>
              <p className="text-xs text-slate-400">
                GPT-4o-mini will generate prerequisite-focused questions for this level. Review before activating.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Number of Questions
              </label>
              <input
                id="ai-count"
                type="number"
                min={1}
                max={20}
                value={aiCount}
                onChange={(e) => setAiCount(e.target.value)}
                className="admin-input w-28"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Question Types
              </label>
              <div className="flex items-center gap-4">
                {(["multiple_choice", "fill_in_the_gap"] as QuestionType[]).map((t) => (
                  <label key={t} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={aiTypes.includes(t)}
                      onChange={(e) =>
                        setAiTypes((prev) =>
                          e.target.checked
                            ? [...prev, t]
                            : prev.filter((x) => x !== t)
                        )
                      }
                      className="w-4 h-4 rounded border-slate-600 bg-slate-800 accent-indigo-500"
                    />
                    <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                      {t === "multiple_choice" ? "Multiple Choice" : "Fill in the Gap"}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <button
            id="generate-btn"
            onClick={handleGenerate}
            disabled={generating}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all duration-200 shadow-[0_4px_16px_rgba(99,102,241,0.35)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generating ? <Spinner size="sm" /> : <SparklesIcon />}
            {generating ? "Generating…" : "Generate Questions"}
          </button>

          {/* AI Preview */}
          {aiPreview.length > 0 && (
            <div className="space-y-3 pt-2">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Review & Approve ({aiPreview.length} pending)
              </p>
              {aiPreview.map((q) => (
                <AiPreviewCard
                  key={q._id}
                  question={q}
                  onApprove={() => handleApprove(q)}
                  onDiscard={() => handleDiscard(q)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── QUESTION FORM ─────────────────────────────────────────────────── */}
      {panel === "form" && (
        <div className="rounded-2xl border border-slate-700/60 bg-slate-900/60 backdrop-blur-sm p-6 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-base font-bold text-white">
              {editingQ ? "Edit Question" : "New Question"}
            </h2>
            <button onClick={cancelForm} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
              <CloseIcon />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Type toggle */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Question Type
              </label>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-800/60 w-fit">
                {(["multiple_choice", "fill_in_the_gap"] as QuestionType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, questionType: t }))}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                      form.questionType === t
                        ? "bg-brand-600 text-white shadow"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {t === "multiple_choice" ? "Multiple Choice" : "Fill in the Gap"}
                  </button>
                ))}
              </div>
            </div>

            {/* Question text */}
            <FormField label="Question" required>
              <textarea
                id="q-text"
                rows={3}
                value={form.questionText}
                onChange={(e) => setForm((f) => ({ ...f, questionText: e.target.value }))}
                placeholder="Enter the question text…"
                className="admin-input resize-none"
                required
              />
            </FormField>

            {/* MC Options */}
            {form.questionType === "multiple_choice" && (
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Options <span className="text-brand-400">*</span>
                </label>
                <div className="space-y-2">
                  {form.options.map((opt, i) => (
                    <div key={opt.id} className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setOptionCorrect(i)}
                        title="Mark as correct"
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          opt.isCorrect
                            ? "border-emerald-500 bg-emerald-500/20"
                            : "border-slate-600 hover:border-emerald-500/50"
                        }`}
                      >
                        {opt.isCorrect && <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />}
                      </button>
                      <span className="text-xs font-bold text-slate-500 w-4 uppercase">{opt.id}</span>
                      <input
                        type="text"
                        value={opt.text}
                        onChange={(e) => setOptionText(i, e.target.value)}
                        placeholder={`Option ${opt.id.toUpperCase()}`}
                        className="admin-input flex-1"
                        required
                      />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-2">Click the circle to mark the correct answer.</p>
              </div>
            )}

            {/* Fill in the gap */}
            {form.questionType === "fill_in_the_gap" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <FormField label="Correct Answer" required>
                  <input
                    id="q-correct-answer"
                    type="text"
                    value={form.correctAnswer}
                    onChange={(e) => setForm((f) => ({ ...f, correctAnswer: e.target.value }))}
                    placeholder="The accepted answer"
                    className="admin-input"
                    required
                  />
                </FormField>
                <FormField label="Grading Strategy">
                  <select
                    id="q-grading"
                    value={form.gradingStrategy}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, gradingStrategy: e.target.value as GradingStrategy }))
                    }
                    className="admin-input"
                  >
                    <option value="exact">Exact match</option>
                    <option value="fuzzy">Fuzzy match</option>
                    <option value="ai">AI graded</option>
                  </select>
                </FormField>
              </div>
            )}

            {/* Difficulty + Active */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField label="Difficulty (1–5)">
                <input
                  id="q-difficulty"
                  type="number"
                  min={1}
                  max={5}
                  value={form.difficultyEstimate}
                  onChange={(e) => setForm((f) => ({ ...f, difficultyEstimate: e.target.value }))}
                  className="admin-input w-20"
                />
              </FormField>
              <div className="flex items-end gap-3 pb-1">
                <Toggle
                  checked={form.isActive}
                  onChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
                  id="q-active"
                />
                <label htmlFor="q-active" className="text-sm text-slate-300 cursor-pointer">
                  Active
                </label>
              </div>
            </div>

            {/* Explanation */}
            <FormField label="Explanation (optional)">
              <textarea
                id="q-explanation"
                rows={2}
                value={form.explanation}
                onChange={(e) => setForm((f) => ({ ...f, explanation: e.target.value }))}
                placeholder="Shown to learners after submission…"
                className="admin-input resize-none"
              />
            </FormField>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={cancelForm}
                className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-400 text-sm font-medium hover:bg-slate-800/50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="q-submit-btn"
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving && <Spinner size="sm" />}
                {editingQ ? "Save Changes" : "Create Question"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── QUESTIONS TABLE ───────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-800/60 overflow-hidden bg-slate-900/40 backdrop-blur-sm">
        {questions.length === 0 ? (
          <EmptyState onAdd={openCreate} onAI={() => setPanel("ai")} />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800/60 bg-slate-900/60">
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider w-16">
                  #
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Question
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider hidden lg:table-cell">
                  Type
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider hidden lg:table-cell w-16">
                  Diff.
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {questions.map((q, idx) => (
                <tr key={q._id} className="group hover:bg-slate-800/30 transition-colors duration-150">
                  <td className="px-6 py-4 text-slate-500 text-xs font-mono">{idx + 1}</td>
                  <td className="px-6 py-4 max-w-sm">
                    <p className="text-slate-200 line-clamp-2 text-sm">{q.questionText}</p>
                    {q.explanation && (
                      <p className="text-slate-500 text-xs mt-0.5 line-clamp-1 italic">
                        {q.explanation}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 hidden lg:table-cell">
                    <TypeBadge type={q.questionType} />
                  </td>
                  <td className="px-6 py-4 hidden lg:table-cell">
                    <DifficultyDots value={q.difficultyEstimate} />
                  </td>
                  <td className="px-6 py-4">
                    {q.isActive ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        Active
                      </span>
                    ) : (
                      <button
                        onClick={() => handleActivate(q)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-emerald-500/15 hover:text-emerald-400 hover:border-emerald-500/25 transition-all duration-150"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Inactive
                      </button>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEdit(q)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition-all duration-150"
                        title="Edit"
                      >
                        <EditIcon />
                      </button>
                      <PopConfirm title="Delete Question?" onConfirm={() => handleDelete(q._id)}>
                        <button
                          disabled={deletingId === q._id}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150 disabled:opacity-40"
                          title="Delete"
                        >
                          {deletingId === q._id ? <Spinner size="sm" /> : <TrashIcon />}
                        </button>
                      </PopConfirm>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function AiPreviewCard({
  question,
  onApprove,
  onDiscard,
}: {
  question: PlacementQuestion;
  onApprove: () => void;
  onDiscard: () => void;
}) {
  return (
    <div className="rounded-xl border border-indigo-500/20 bg-slate-900/60 p-4 space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <TypeBadge type={question.questionType} />
            <DifficultyDots value={question.difficultyEstimate} />
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">{question.questionText}</p>
        </div>
      </div>

      {question.questionType === "multiple_choice" && question.options?.length > 0 && (
        <div className="space-y-1">
          {question.options.map((o) => (
            <div
              key={o.id}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs ${
                o.isCorrect
                  ? "bg-emerald-500/15 border border-emerald-500/25 text-emerald-300"
                  : "bg-slate-800/50 text-slate-400"
              }`}
            >
              <span className="font-mono font-bold uppercase w-4">{o.id}.</span>
              {o.text}
              {o.isCorrect && <CheckIcon className="ml-auto text-emerald-400" />}
            </div>
          ))}
        </div>
      )}

      {question.questionType === "fill_in_the_gap" && (
        <div className="px-3 py-2 rounded-lg bg-slate-800/50 text-xs text-slate-300">
          <span className="text-slate-500">Answer: </span>
          <span className="font-medium">{question.correctAnswer}</span>
          <span className="ml-3 text-slate-500">
            Strategy: <span className="text-indigo-400">{question.gradingStrategy}</span>
          </span>
        </div>
      )}

      {question.explanation && (
        <p className="text-xs text-slate-500 italic">{question.explanation}</p>
      )}

      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={onApprove}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold hover:bg-emerald-600/30 transition-colors"
        >
          <CheckIcon />
          Approve & Activate
        </button>
        <button
          onClick={onDiscard}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-colors"
        >
          <CloseIcon className="w-3 h-3" />
          Discard
        </button>
      </div>
    </div>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
        {label} {required && <span className="text-brand-400">*</span>}
      </label>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button
      type="button"
      id={id}
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-6 rounded-full transition-colors duration-200 ${checked ? "bg-brand-600" : "bg-slate-700"}`}
    >
      <span
        className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${checked ? "translate-x-4" : "translate-x-0"}`}
      />
    </button>
  );
}

function TypeBadge({ type }: { type: QuestionType }) {
  return type === "multiple_choice" ? (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-brand-500/15 text-brand-400 border border-brand-500/20">
      MC
    </span>
  ) : (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-500/15 text-purple-400 border border-purple-500/20">
      FITG
    </span>
  );
}

function DifficultyDots({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={`w-2 h-2 rounded-full ${i < value ? "bg-brand-500" : "bg-slate-700"}`}
        />
      ))}
    </div>
  );
}

function StatBadge({ label, value, color }: { label: string; value: number; color: "slate" | "emerald" | "amber" }) {
  const colors = {
    slate: "bg-slate-800 text-slate-300 border-slate-700",
    emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${colors[color]}`}>
      {value} {label}
    </span>
  );
}

function EmptyState({ onAdd, onAI }: { onAdd: () => void; onAI: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-slate-300 font-semibold">No questions yet</p>
        <p className="text-slate-500 text-sm mt-1">Add manually or let AI generate them</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={onAdd}
          className="text-sm text-brand-400 hover:text-brand-300 font-medium transition-colors"
        >
          + Add manually
        </button>
        <span className="text-slate-600">or</span>
        <button
          onClick={onAI}
          className="text-sm text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
        >
          ✦ Generate with AI
        </button>
      </div>
    </div>
  );
}

function Spinner({ size = "md" }: { size?: "sm" | "md" }) {
  const s = size === "sm" ? "w-4 h-4 border-2" : "w-8 h-8 border-2";
  return <div className={`${s} rounded-full border-slate-600 border-t-brand-500 animate-spin`} />;
}

function SparklesIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={`w-4 h-4 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.091z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}
function EditIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
  );
}
function CloseIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
function CheckIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}
function ChevronRight() {
  return (
    <svg className="w-3.5 h-3.5 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  );
}
