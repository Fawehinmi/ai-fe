"use client";

import { useState, useCallback, useEffect } from "react";
import { toast } from "sonner";
import {
  getStudentQuiz,
  submitQuiz,
  getQuizAttempts,
  type QuizData,
  type QuizAttemptResult,
  type QuizAttempt,
} from "@/lib/api/quiz";

type QuizPhase = "idle" | "loading" | "taking" | "submitting" | "results" | "already_passed" | "empty";

interface QuizPlayerProps {
  assessmentId: string;
  onPassed?: () => void;
}

export default function QuizPlayer({ assessmentId, onPassed }: QuizPlayerProps) {
  const [phase, setPhase] = useState<QuizPhase>("loading");
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [pastAttempts, setPastAttempts] = useState<QuizAttempt[]>([]);
  const [showAttempts, setShowAttempts] = useState(false);

  // Initialize quiz state on mount or when assessmentId changes
  useEffect(() => {
    let isCancelled = false;

    async function loadInitial() {
      setPhase("loading");
      try {
        const [quizData, attempts] = await Promise.all([
          getStudentQuiz(assessmentId),
          getQuizAttempts(assessmentId),
        ]);

        if (isCancelled) return;

        if (!quizData) {
          setPhase("idle");
          return;
        }

        setQuiz(quizData);
        setPastAttempts(attempts || []);

        // If quiz has no questions, don't trap student
        if (!quizData.questions || quizData.questions.length === 0) {
          onPassed?.();
          setPhase("empty");
          return;
        }

        // If not required, inform parent
        if (!quizData.isRequired) {
          onPassed?.();
        }

        // Check if student already passed in a previous attempt
        const bestPassed = (attempts || []).find((a) => a.passed);
        if (bestPassed) {
          onPassed?.();
          setPhase("already_passed");
          return;
        }

        setPhase("idle");
      } catch (err) {
        if (!isCancelled) {
          console.error("Failed to initialize quiz:", err);
          setPhase("idle");
        }
      }
    }

    loadInitial();

    return () => {
      isCancelled = true;
    };
  }, [assessmentId, onPassed]);

  const startQuiz = useCallback(async () => {
    if (!quiz) {
      setPhase("loading");
      try {
        const [quizData, attempts] = await Promise.all([
          getStudentQuiz(assessmentId),
          getQuizAttempts(assessmentId),
        ]);
        if (!quizData || !quizData.questions || quizData.questions.length === 0) {
          toast.info("No questions in this quiz yet");
          onPassed?.();
          setPhase("empty");
          return;
        }
        setQuiz(quizData);
        setPastAttempts(attempts || []);
        setAnswers({});
        setCurrentIndex(0);
        setPhase("taking");
      } catch {
        toast.error("Failed to load quiz");
        setPhase("idle");
      }
      return;
    }

    if (!quiz.questions || quiz.questions.length === 0) {
      toast.info("No questions in this quiz yet");
      onPassed?.();
      setPhase("empty");
      return;
    }

    setAnswers({});
    setCurrentIndex(0);
    setPhase("taking");
  }, [assessmentId, quiz, onPassed]);

  const retakeQuiz = useCallback(() => {
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
    setPhase("taking");
  }, []);

  function handleAnswer(questionId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  function goNext() {
    if (!quiz) return;
    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  }

  function goPrev() {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1);
  }

  async function handleSubmit() {
    if (!quiz) return;
    const unanswered = quiz.questions.filter((q) => !answers[q._id]);
    if (unanswered.length > 0) {
      toast.error(`Please answer all questions (${unanswered.length} remaining)`);
      // Jump to first unanswered
      const idx = quiz.questions.findIndex((q) => !answers[q._id]);
      if (idx !== -1) setCurrentIndex(idx);
      return;
    }

    setPhase("submitting");
    try {
      const payload = {
        answers: Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer })),
      };
      const res = await submitQuiz(assessmentId, payload);
      setResult(res);

      const updatedAttempts = await getQuizAttempts(assessmentId);
      setPastAttempts(updatedAttempts);
      setPhase("results");

      if (res.passed) {
        toast.success("🎉 You passed the quiz!");
        onPassed?.();
      } else {
        toast.error(`You scored ${res.percentage}% — need ${res.passMark}% to pass`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit quiz");
      setPhase("taking");
    }
  }

  // ── LOADING ───────────────────────────────────────────────────────
  if (phase === "loading") {
    return (
      <div className="mt-8 p-8 border border-slate-800/60 bg-slate-900/60 rounded-2xl flex items-center justify-center gap-3">
        <div className="w-5 h-5 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
        <span className="text-slate-400 text-sm">Loading quiz…</span>
      </div>
    );
  }

  // ── EMPTY ─────────────────────────────────────────────────────────
  if (phase === "empty") {
    return (
      <div className="mt-8 p-6 border border-slate-800/60 bg-slate-900/40 rounded-2xl flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <div>
          <h3 className="font-bold text-white text-sm">Quiz in preparation</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            This lesson has a quiz slot, but no questions have been added yet. You may complete the lesson.
          </p>
        </div>
      </div>
    );
  }

  // ── ALREADY PASSED ────────────────────────────────────────────────
  if (phase === "already_passed" && quiz) {
    const best = pastAttempts.reduce(
      (b, a) => (a.percentage > (b?.percentage ?? 0) ? a : b),
      pastAttempts[0]
    );
    return (
      <div className="mt-8 p-6 border border-emerald-500/30 bg-emerald-500/5 rounded-2xl">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-white text-base">Quiz Passed ✓</h3>
            <p className="text-sm text-emerald-400 mt-0.5">
              Best score: {best?.percentage ?? 0}% · Pass mark: {quiz.passMark}%
            </p>
            {quiz.title && <p className="text-xs text-slate-400 mt-1">{quiz.title}</p>}
          </div>
          <button
            onClick={retakeQuiz}
            className="shrink-0 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-xl transition-colors border border-slate-700"
          >
            Retake
          </button>
        </div>
      </div>
    );
  }

  // ── IDLE ──────────────────────────────────────────────────────────
  if (phase === "idle") {
    const qCount = quiz?.questions?.length ?? 0;
    return (
      <div className="mt-8 p-6 border border-brand-500/30 bg-brand-500/5 rounded-2xl">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-brand-500/15 text-brand-400 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white text-base">{quiz?.title || "Lesson Quiz"}</h3>
              {quiz && (
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                  quiz.isRequired ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-slate-800 text-slate-400"
                }`}>
                  {quiz.isRequired ? "Required" : "Optional"}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-400 mt-1">
              {quiz?.instructions || "Test your understanding of this lesson."}
            </p>
            {quiz && (
              <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                <span>{qCount} {qCount === 1 ? "question" : "questions"}</span>
                <span>•</span>
                <span>Pass mark: {quiz.passMark}%</span>
                {pastAttempts.length > 0 && (
                  <>
                    <span>•</span>
                    <span>{pastAttempts.length} past {pastAttempts.length === 1 ? "attempt" : "attempts"}</span>
                  </>
                )}
              </div>
            )}
          </div>
          <button
            onClick={startQuiz}
            className="shrink-0 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-brand-500/20"
          >
            Start Quiz
          </button>
        </div>
      </div>
    );
  }

  // ── TAKING / SUBMITTING ───────────────────────────────────────────
  if ((phase === "taking" || phase === "submitting") && quiz && quiz.questions && quiz.questions.length > 0) {
    const question = quiz.questions[currentIndex] || quiz.questions[0];
    const totalQ = quiz.questions.length;
    const answered = Object.keys(answers).length;
    const progress = Math.round((answered / totalQ) * 100);

    return (
      <div className="mt-8 border border-slate-800/60 bg-slate-900/60 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800/60">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-bold text-white text-base">{quiz.title}</h3>
              <p className="text-xs text-slate-500 mt-0.5">Pass mark: {quiz.passMark}%</p>
            </div>
            <span className="text-sm text-slate-400 font-medium">
              {currentIndex + 1} / {totalQ}
            </span>
          </div>
          {/* Progress bar */}
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          {/* Question navigator pills */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {quiz.questions.map((q, i) => (
              <button
                key={q._id}
                onClick={() => setCurrentIndex(i)}
                className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors ${
                  i === currentIndex
                    ? "bg-brand-600 text-white"
                    : answers[q._id]
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Question body */}
        <div className="p-6 space-y-5">
          {quiz.instructions && currentIndex === 0 && (
            <div className="p-3 bg-slate-800/60 border border-slate-700/50 rounded-xl text-xs text-slate-400">
              {quiz.instructions}
            </div>
          )}

          <p className="text-white font-semibold text-base leading-relaxed">
            {question.questionText}
          </p>

          {/* Multiple choice */}
          {question.questionType === "multiple_choice" && question.options && (
            <div className="space-y-2.5">
              {question.options.map((opt) => {
                const selected = answers[question._id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleAnswer(question._id, opt.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all text-sm font-medium ${
                      selected
                        ? "border-brand-500 bg-brand-500/10 text-white"
                        : "border-slate-700/60 bg-slate-800/40 text-slate-300 hover:border-slate-600 hover:bg-slate-800/70"
                    }`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-lg mr-3 text-xs font-bold ${
                        selected ? "bg-brand-600 text-white" : "bg-slate-700 text-slate-400"
                      }`}
                    >
                      {opt.id.toUpperCase()}
                    </span>
                    {opt.text}
                  </button>
                );
              })}
            </div>
          )}

          {/* True / False */}
          {question.questionType === "true_false" && (
            <div className="flex gap-3">
              {["true", "false"].map((val) => {
                const selected = answers[question._id] === val;
                return (
                  <button
                    key={val}
                    onClick={() => handleAnswer(question._id, val)}
                    className={`flex-1 py-4 rounded-xl border transition-all text-sm font-bold capitalize ${
                      selected
                        ? "border-brand-500 bg-brand-500/10 text-white"
                        : "border-slate-700/60 bg-slate-800/40 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    {val === "true" ? "✓ True" : "✕ False"}
                  </button>
                );
              })}
            </div>
          )}

          {/* Fill in the gap */}
          {question.questionType === "fill_in_the_gap" && (
            <input
              type="text"
              placeholder="Type your answer…"
              value={answers[question._id] ?? ""}
              onChange={(e) => handleAnswer(question._id, e.target.value)}
              className="w-full p-4 bg-slate-800/60 border border-slate-700/60 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500 transition-colors text-sm"
            />
          )}
        </div>

        {/* Footer nav */}
        <div className="p-5 border-t border-slate-800/60 flex items-center justify-between gap-3">
          <button
            onClick={goPrev}
            disabled={currentIndex === 0}
            className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-sm font-medium hover:bg-slate-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            ← Previous
          </button>

          <span className="text-xs text-slate-500">
            {answered} / {totalQ} answered
          </span>

          {currentIndex < totalQ - 1 ? (
            <button
              onClick={goNext}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors border border-slate-700"
            >
              Next →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={phase === "submitting"}
              className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold transition-colors shadow-lg shadow-brand-500/20 disabled:opacity-60 flex items-center gap-2"
            >
              {phase === "submitting" && (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              {phase === "submitting" ? "Submitting…" : "Submit Quiz"}
            </button>
          )}
        </div>
      </div>
    );
  }

  // ── RESULTS ───────────────────────────────────────────────────────
  if (phase === "results" && result && quiz) {
    return (
      <div className="mt-8 border border-slate-800/60 bg-slate-900/60 rounded-2xl overflow-hidden">
        {/* Score banner */}
        <div
          className={`p-6 ${
            result.passed
              ? "bg-emerald-500/10 border-b border-emerald-500/20"
              : "bg-red-500/10 border-b border-red-500/20"
          }`}
        >
          <div className="flex items-center gap-4">
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black ${
                result.passed ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
              }`}
            >
              {result.percentage}%
            </div>
            <div>
              <h3 className="font-black text-white text-xl">
                {result.passed ? "🎉 Quiz Passed!" : "Not quite — try again"}
              </h3>
              <p className="text-sm text-slate-400 mt-0.5">
                {result.score} of {result.total} correct · Pass mark {result.passMark}%
              </p>
            </div>
          </div>
        </div>

        {/* Answer review */}
        <div className="p-5 space-y-3 max-h-[480px] overflow-y-auto custom-scrollbar">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Review</h4>
          {result.answers.map((a, i) => {
            const question = (quiz.questions || []).find((q) => q._id === a.questionId);
            return (
              <div
                key={a.questionId}
                className={`p-4 rounded-xl border ${
                  a.correct
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-red-500/30 bg-red-500/5"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                      a.correct
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-red-500/20 text-red-400"
                    }`}
                  >
                    {a.correct ? "✓" : "✕"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium leading-snug">
                      <span className="text-slate-500 mr-1">Q{i + 1}.</span>
                      {question?.questionText ?? `Question ${i + 1}`}
                    </p>
                    {!a.correct && (
                      <div className="mt-2 space-y-1">
                        <p className="text-xs text-red-400">Your answer: {a.yourAnswer || "—"}</p>
                        <p className="text-xs text-emerald-400">Correct: {a.correctAnswer}</p>
                      </div>
                    )}
                    {a.explanation && (
                      <p className="text-xs text-slate-400 mt-2 bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/40">
                        💡 {a.explanation}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-slate-800/60 flex items-center justify-between gap-3">
          <button
            onClick={() => setShowAttempts((v) => !v)}
            className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            {showAttempts ? "Hide" : "View"} attempt history ({pastAttempts.length})
          </button>
          <button
            onClick={retakeQuiz}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors border border-slate-700"
          >
            {result.passed ? "Retake Quiz" : "Try Again"}
          </button>
        </div>

        {showAttempts && (
          <div className="border-t border-slate-800/60 p-5 space-y-2">
            {pastAttempts.map((attempt, i) => (
              <div
                key={attempt._id}
                className="flex items-center justify-between text-sm p-3 bg-slate-800/40 rounded-xl"
              >
                <span className="text-slate-400">Attempt {pastAttempts.length - i}</span>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-bold ${attempt.passed ? "text-emerald-400" : "text-red-400"}`}
                  >
                    {attempt.percentage}%
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-lg font-medium ${
                      attempt.passed
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {attempt.passed ? "Passed" : "Failed"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return null;
}
