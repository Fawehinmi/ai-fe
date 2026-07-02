"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { signOut } from "next-auth/react";

// ─── Types ────────────────────────────────────────────────────────────────────
interface LearnerLevel {
  _id: string;
  name: string;
  description: string;
  order: number;
}

interface Question {
  _id: string;
  questionText: string;
  questionType: "multiple_choice" | "fill_in_the_gap";
  options?: { id: string; text: string }[];
  difficultyEstimate: number;
}

interface EvalResult {
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  assignedLevelId: string;
}

type Step = "select-level" | "test" | "evaluating" | "result";

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("select-level");
  const [levels, setLevels] = useState<LearnerLevel[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<LearnerLevel | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<EvalResult | null>(null);
  const [assignedLevel, setAssignedLevel] = useState<LearnerLevel | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);

  // Fetch all active levels on mount
  useEffect(() => {
    fetch("/api/onboarding/levels")
      .then((r) => r.json())
      .then(setLevels)
      .catch(() => toast.error("Failed to load levels"));
  }, []);

  const handleLevelSelect = useCallback(
    async (level: LearnerLevel) => {
      setSelectedLevel(level);
      setLoading(true);
      try {
        const res = await fetch(`/api/onboarding/test?levelId=${level._id}`);
        if (!res.ok) throw new Error("Failed to fetch questions");
        const qs: Question[] = await res.json();
        if (qs.length === 0) {
          toast.error("No questions available for this level yet. Please pick another.");
          setLoading(false);
          return;
        }
        setQuestions(qs);
        setAnswers({});
        setCurrentQuestion(0);
        setStep("test");
      } catch {
        toast.error("Could not load the test. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handleAnswer = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmitTest = async () => {
    const unanswered = questions.filter((q) => !answers[q._id]);
    if (unanswered.length > 0) {
      toast.error(`Please answer all questions (${unanswered.length} remaining)`);
      return;
    }

    setStep("evaluating");

    try {
      const payload = {
        levelId: selectedLevel!._id,
        answers: Object.entries(answers).map(([questionId, answer]) => ({
          questionId,
          answer,
        })),
      };

      const res = await fetch("/api/onboarding/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Evaluation failed");
      const evalResult: EvalResult = await res.json();
      setResult(evalResult);

      // Resolve the actual assigned level name
      const assignedLvl = levels.find(
        (l) => l._id === evalResult.assignedLevelId
      );
      setAssignedLevel(assignedLvl ?? selectedLevel);
      setStep("result");
    } catch {
      toast.error("Something went wrong. Please try again.");
      setStep("test");
    }
  };

  const handleGoToDashboard = async () => {
    // Force session refresh to pick up new onboardingCompleted value
    await signOut({ redirect: false });
    router.push("/signin");
  };

  const progress =
    questions.length > 0 ? ((currentQuestion + 1) / questions.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-600/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* STEP 1 — Level Selection */}
      {step === "select-level" && (
        <div className="w-full max-w-2xl animate-fade-in">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
              Step 1 of 2 — Level Selection
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
              Where are you on your{" "}
              <span className="bg-gradient-to-r from-brand-400 to-indigo-400 bg-clip-text text-transparent">
                AI journey?
              </span>
            </h1>
            <p className="text-slate-400 text-sm max-w-md mx-auto">
              Select the level that best describes your current knowledge. We&apos;ll confirm it with a short placement test.
            </p>
          </div>

          {/* Level Cards */}
          {levels.length === 0 ? (
            <div className="flex justify-center py-16">
              <Spinner />
            </div>
          ) : (
            <div className="grid gap-4">
              {levels.map((level, i) => (
                <button
                  key={level._id}
                  id={`level-card-${i}`}
                  onClick={() => !loading && handleLevelSelect(level)}
                  disabled={loading}
                  className="group w-full text-left p-5 rounded-2xl border border-slate-800/60 bg-slate-900/50 hover:border-brand-500/40 hover:bg-slate-800/60 transition-all duration-200 backdrop-blur-sm active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 font-bold text-base flex items-center justify-center shrink-0 group-hover:bg-brand-500/20 transition-colors">
                      {level.order}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-semibold text-white text-base">
                          {level.name}
                        </span>
                        {loading && selectedLevel?._id === level._id && (
                          <Spinner size="sm" />
                        )}
                      </div>
                      <p className="text-sm text-slate-400 line-clamp-2">
                        {level.description}
                      </p>
                    </div>
                    <ChevronRightIcon className="w-5 h-5 text-slate-600 group-hover:text-brand-400 transition-colors shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* STEP 2 — Placement Test */}
      {step === "test" && questions.length > 0 && (
        <div className="w-full max-w-2xl animate-fade-in">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              Step 2 of 2 — Placement Test
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">
              {selectedLevel?.name} Assessment
            </h2>
            <p className="text-slate-400 text-sm">
              {questions.length} questions · Answer all to continue
            </p>
          </div>

          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex justify-between text-xs text-slate-500 mb-2">
              <span>Question {currentQuestion + 1} of {questions.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-500 to-indigo-500 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Question card */}
          <div className="rounded-2xl border border-slate-800/60 bg-slate-900/50 backdrop-blur-sm p-6 mb-5">
            <div className="flex items-start gap-3 mb-5">
              <span className="mt-0.5 w-6 h-6 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-bold flex items-center justify-center shrink-0">
                {currentQuestion + 1}
              </span>
              <p className="text-white font-medium leading-relaxed">
                {questions[currentQuestion].questionText}
              </p>
            </div>

            {questions[currentQuestion].questionType === "multiple_choice" ? (
              <div className="space-y-3 pl-9">
                {questions[currentQuestion].options?.map((opt) => (
                  <button
                    key={opt.id}
                    id={`option-${opt.id}`}
                    onClick={() =>
                      handleAnswer(questions[currentQuestion]._id, opt.id)
                    }
                    className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl border text-sm transition-all duration-150 ${
                      answers[questions[currentQuestion]._id] === opt.id
                        ? "border-brand-500 bg-brand-500/10 text-brand-300"
                        : "border-slate-700/60 bg-slate-800/30 text-slate-300 hover:border-slate-600 hover:bg-slate-800/60"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        answers[questions[currentQuestion]._id] === opt.id
                          ? "border-brand-500 bg-brand-500"
                          : "border-slate-600"
                      }`}
                    >
                      {answers[questions[currentQuestion]._id] === opt.id && (
                        <span className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </span>
                    {opt.text}
                  </button>
                ))}
              </div>
            ) : (
              <div className="pl-9">
                <input
                  id={`fill-${questions[currentQuestion]._id}`}
                  type="text"
                  placeholder="Type your answer..."
                  value={answers[questions[currentQuestion]._id] ?? ""}
                  onChange={(e) =>
                    handleAnswer(questions[currentQuestion]._id, e.target.value)
                  }
                  className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-500 transition-colors"
                />
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={() => setCurrentQuestion((p) => Math.max(0, p - 1))}
              disabled={currentQuestion === 0}
              className="px-5 py-2.5 rounded-xl border border-slate-700 text-slate-400 text-sm font-medium hover:bg-slate-800/50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <div className="flex items-center gap-1.5">
              {questions.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentQuestion(i)}
                  className={`w-2 h-2 rounded-full transition-all duration-150 ${
                    i === currentQuestion
                      ? "bg-brand-400 w-4"
                      : answers[questions[i]._id]
                      ? "bg-brand-500/60"
                      : "bg-slate-700"
                  }`}
                />
              ))}
            </div>
            {currentQuestion < questions.length - 1 ? (
              <button
                onClick={() =>
                  setCurrentQuestion((p) => Math.min(questions.length - 1, p + 1))
                }
                className="px-5 py-2.5 rounded-xl bg-slate-800 text-white text-sm font-medium hover:bg-slate-700 transition-colors"
              >
                Next
              </button>
            ) : (
              <button
                id="submit-test-btn"
                onClick={handleSubmitTest}
                className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-all duration-200 shadow-[0_4px_16px_rgba(37,99,235,0.35)] hover:scale-[1.02] active:scale-[0.98]"
              >
                Submit Test
              </button>
            )}
          </div>
        </div>
      )}

      {/* STEP 3 — Evaluating animation */}
      {step === "evaluating" && (
        <div className="flex flex-col items-center gap-6 animate-fade-in">
          <div className="relative w-24 h-24">
            <div className="absolute inset-0 rounded-full border-4 border-brand-500/20 border-t-brand-500 animate-spin" />
            <div className="absolute inset-3 rounded-full border-4 border-indigo-500/20 border-b-indigo-500 animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <BrainIcon className="w-8 h-8 text-brand-400" />
            </div>
          </div>
          <div className="text-center">
            <p className="text-white font-semibold text-lg">Analysing your results...</p>
            <p className="text-slate-400 text-sm mt-1">Calculating your best level</p>
          </div>
        </div>
      )}

      {/* STEP 4 — Result */}
      {step === "result" && result && (
        <div className="w-full max-w-lg text-center animate-fade-in space-y-6">
          {/* Badge */}
          <div className="mx-auto w-24 h-24 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center shadow-[0_0_40px_rgba(37,99,235,0.4)] animate-scale-in">
            <span className="text-4xl">🎓</span>
          </div>

          <div className="space-y-2">
            <p className="text-slate-400 text-sm font-medium uppercase tracking-widest">
              Your assigned level
            </p>
            <h1 className="text-4xl font-bold text-white tracking-tight">
              {assignedLevel?.name ?? selectedLevel?.name}
            </h1>
            <p className="text-slate-400 text-sm max-w-sm mx-auto">
              {assignedLevel?.description ?? selectedLevel?.description}
            </p>
          </div>

          {/* Score card */}
          <div className="rounded-2xl border border-slate-800/60 bg-slate-900/50 backdrop-blur-sm p-5 flex items-center justify-around">
            <ScoreStat label="Score" value={`${result.score}/${result.total}`} />
            <div className="w-px h-10 bg-slate-800" />
            <ScoreStat label="Accuracy" value={`${Math.round(result.percentage)}%`} />
            <div className="w-px h-10 bg-slate-800" />
            <ScoreStat
              label="Status"
              value={result.passed ? "✓ Passed" : "✗ Adjusted"}
              highlight={result.passed}
            />
          </div>

          {!result.passed && (
            <p className="text-sm text-amber-400/80 bg-amber-500/5 border border-amber-500/15 rounded-xl px-4 py-3">
              You scored below 60% — we&apos;ve placed you one level lower to set you up for success.
            </p>
          )}

          <button
            id="go-to-dashboard-btn"
            onClick={handleGoToDashboard}
            className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-semibold transition-all duration-300 shadow-[0_4px_20px_rgba(37,99,235,0.3)] hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2"
          >
            Start Learning
            <ArrowRightIcon className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function ScoreStat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="text-center">
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <p
        className={`text-lg font-bold ${
          highlight ? "text-emerald-400" : "text-white"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function Spinner({ size = "md" }: { size?: "sm" | "md" }) {
  const s = size === "sm" ? "w-4 h-4 border-2" : "w-8 h-8 border-2";
  return <div className={`${s} rounded-full border-slate-700 border-t-brand-500 animate-spin`} />;
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
    </svg>
  );
}

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

function BrainIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714a2.25 2.25 0 001.357 2.059l1.893.95A2.25 2.25 0 0019 14.028v1.472c0 .463-.13.918-.382 1.312l-1.748 2.798A2.25 2.25 0 0114.93 21H9.07a2.25 2.25 0 01-1.94-1.09L5.382 17.11A2.25 2.25 0 015 15.797V14.5m4.75-11.396A24.13 24.13 0 0112 3m2.25.104v5.714" />
    </svg>
  );
}
