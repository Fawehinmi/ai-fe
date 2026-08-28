"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  getStudentSkills,
  getSkillPlacementQuiz,
  submitSkillPlacement,
  type Skill,
  type SkillPlacementSet,
  type SkillPlacementVerdict,
  type SkillPlacementResult,
} from "@/lib/api/student";

type Step = "select-skills" | "quiz" | "evaluating" | "result";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("select-skills");
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingSkills, setLoadingSkills] = useState(true);

  // Quiz state
  const [quizSets, setQuizSets] = useState<SkillPlacementSet[]>([]);
  const [currentSkillIdx, setCurrentSkillIdx] = useState(0);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({}); // questionId -> answer
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  // Result state
  const [evalResult, setEvalResult] = useState<SkillPlacementResult | null>(null);

  // Fetch skills on mount
  useEffect(() => {
    fetchSkills();
  }, []);

  async function fetchSkills() {
    setLoadingSkills(true);
    try {
      const data = await getStudentSkills();
      setSkills(data);
    } catch {
      toast.error("Failed to load skills catalog");
    } finally {
      setLoadingSkills(false);
    }
  }

  const categories = useMemo(() => {
    const set = new Set(skills.map((s) => s.category).filter(Boolean));
    return Array.from(set).sort();
  }, [skills]);

  const skillsByCategory = useMemo(() => {
    const map: Record<string, Skill[]> = {};
    skills.forEach((s) => {
      const cat = s.category || "General";
      if (!map[cat]) map[cat] = [];
      if (
        (selectedCategory === "all" || s.category === selectedCategory) &&
        (searchQuery === "" ||
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.category.toLowerCase().includes(searchQuery.toLowerCase()))
      ) {
        map[cat].push(s);
      }
    });
    return map;
  }, [skills, selectedCategory, searchQuery]);

  function toggleSkill(skillId: string) {
    setSelectedSkillIds((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    );
  }

  function handleSelectAllVisible() {
    const visibleIds = Object.values(skillsByCategory)
      .flat()
      .map((s) => s._id);
    setSelectedSkillIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
  }

  function handleClearAll() {
    setSelectedSkillIds([]);
  }

  async function handleStartQuiz() {
    if (selectedSkillIds.length === 0) {
      // Complete beginner path -> skip straight to dashboard
      router.push("/courses");
      return;
    }

    setLoadingQuiz(true);
    try {
      const sets = await getSkillPlacementQuiz(selectedSkillIds);
      // Filter sets that actually have questions
      const validSets = sets.filter((s) => s.questions && s.questions.length > 0);

      if (validSets.length === 0) {
        toast.info(
          "Placement questions are being curated for these skills. You can jump right into the course library!"
        );
        router.push("/courses");
        return;
      }

      setQuizSets(validSets);
      setCurrentSkillIdx(0);
      setCurrentQuestionIdx(0);
      setAnswers({});
      setStep("quiz");
    } catch {
      toast.error("Could not load placement questions. Please try again.");
    } finally {
      setLoadingQuiz(false);
    }
  }

  const currentSet = quizSets[currentSkillIdx];
  const currentQuestion = currentSet?.questions[currentQuestionIdx];
  const currentSkillMeta = skills.find((s) => s._id === currentSet?.skillId);

  // Total questions count across all sets
  const totalQuestions = useMemo(() => {
    return quizSets.reduce((acc, s) => acc + (s.questions?.length ?? 0), 0);
  }, [quizSets]);

  // Overall question index for progress bar
  const overallQuestionNumber = useMemo(() => {
    let count = 0;
    for (let i = 0; i < currentSkillIdx; i++) {
      count += quizSets[i]?.questions?.length ?? 0;
    }
    return count + currentQuestionIdx + 1;
  }, [quizSets, currentSkillIdx, currentQuestionIdx]);

  const overallProgress = totalQuestions > 0 ? (overallQuestionNumber / totalQuestions) * 100 : 0;

  function handleAnswer(questionId: string, answer: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  }

  function handleNextQuestion() {
    if (!currentSet) return;
    if (currentQuestionIdx < currentSet.questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else if (currentSkillIdx < quizSets.length - 1) {
      setCurrentSkillIdx((prev) => prev + 1);
      setCurrentQuestionIdx(0);
    }
  }

  function handlePrevQuestion() {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx((prev) => prev - 1);
    } else if (currentSkillIdx > 0) {
      const prevSetIdx = currentSkillIdx - 1;
      setCurrentSkillIdx(prevSetIdx);
      setCurrentQuestionIdx((quizSets[prevSetIdx]?.questions?.length ?? 1) - 1);
    }
  }

  async function handleSubmitQuiz() {
    // Check if any question was left unanswered
    const allQuestions = quizSets.flatMap((s) => s.questions);
    const unanswered = allQuestions.filter((q) => !answers[q._id]);
    if (unanswered.length > 0) {
      toast.error(`Please answer all questions (${unanswered.length} unanswered)`);
      return;
    }

    setStep("evaluating");
    try {
      const payload = {
        results: quizSets.map((s) => ({
          skillId: s.skillId,
          answers: s.questions.map((q) => ({
            questionId: q._id,
            answer: answers[q._id] ?? "",
          })),
        })),
      };

      const result = await submitSkillPlacement(payload);
      setEvalResult(result);
      setStep("result");
    } catch (err: any) {
      toast.error(err.message || "Failed to evaluate test. Please try again.");
      setStep("quiz");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Glow Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* STEP 1: SELF-SELECT SKILLS */}
      {step === "select-skills" && (
        <div className="w-full max-w-3xl animate-fade-in space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
              Step 1 of 2 — Skill Self-Selection
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-2">
              What do you already{" "}
              <span className="bg-gradient-to-r from-brand-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                know?
              </span>
            </h1>
            <p className="text-slate-400 text-sm max-w-lg mx-auto">
              Select any skills you already understand. We&apos;ll give you a quick quiz to verify them so you can unlock advanced courses immediately!
            </p>
          </div>

          {/* Search & Category Pills */}
          <div className="space-y-3 bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80 backdrop-blur-sm">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <svg
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  placeholder="Search skills (e.g. Python, Linear Algebra, PyTorch)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-800/80 border border-slate-700/60 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                <button
                  type="button"
                  onClick={handleSelectAllVisible}
                  className="text-xs font-semibold text-brand-400 hover:text-brand-300 px-2 py-1"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-300 px-2 py-1"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Category tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                  selectedCategory === "all"
                    ? "bg-brand-600 text-white shadow-sm shadow-brand-500/30"
                    : "bg-slate-800/60 text-slate-400 hover:text-white"
                }`}
              >
                All Categories ({skills.length})
              </button>
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                    selectedCategory === cat
                      ? "bg-brand-600 text-white shadow-sm shadow-brand-500/30"
                      : "bg-slate-800/60 text-slate-400 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Skill Selector Grid */}
          {loadingSkills ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 rounded-full border-2 border-slate-700 border-t-brand-500 animate-spin" />
            </div>
          ) : Object.keys(skillsByCategory).length === 0 ? (
            <div className="p-12 text-center border border-slate-800 rounded-2xl bg-slate-900/40">
              <p className="text-slate-400 text-sm">No skills found matching &ldquo;{searchQuery}&rdquo;</p>
            </div>
          ) : (
            <div className="space-y-5 max-h-[420px] overflow-y-auto pr-1">
              {Object.entries(skillsByCategory).map(([category, catSkills]) => {
                if (catSkills.length === 0) return null;
                return (
                  <div key={category} className="space-y-2.5">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <span>{category}</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                      <span className="text-[11px] text-slate-500 font-normal">
                        {catSkills.filter((s) => selectedSkillIds.includes(s._id)).length}/
                        {catSkills.length} selected
                      </span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {catSkills.map((skill) => {
                        const isSelected = selectedSkillIds.includes(skill._id);
                        return (
                          <button
                            type="button"
                            key={skill._id}
                            onClick={() => toggleSkill(skill._id)}
                            className={`p-3.5 rounded-xl border text-left transition-all duration-150 flex items-start gap-3 group ${
                              isSelected
                                ? "bg-brand-600/15 border-brand-500/50 shadow-md shadow-brand-500/10 text-white"
                                : "bg-slate-900/50 border-slate-800/80 hover:border-slate-700 text-slate-300"
                            }`}
                          >
                            <div
                              className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                isSelected
                                  ? "bg-brand-500 border-brand-500 text-white"
                                  : "border-slate-700 bg-slate-800 group-hover:border-slate-600"
                              }`}
                            >
                              {isSelected && (
                                <svg
                                  className="w-3.5 h-3.5"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={3}
                                >
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold leading-snug">{skill.name}</p>
                              {skill.description && (
                                <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                  {skill.description}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => router.push("/courses")}
              className="text-xs font-semibold text-slate-500 hover:text-slate-300 transition-colors"
            >
              I&apos;m starting completely fresh &rarr; Skip directly to Courses
            </button>

            <button
              type="button"
              onClick={handleStartQuiz}
              disabled={loadingQuiz}
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm transition-all shadow-xl shadow-brand-500/25 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loadingQuiz ? (
                <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : selectedSkillIds.length === 0 ? (
                "Start with Foundational Courses"
              ) : (
                `Verify Selected Skills (${selectedSkillIds.length}) →`
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: VERIFICATION QUIZ */}
      {step === "quiz" && currentSet && currentQuestion && (
        <div className="w-full max-w-2xl animate-fade-in space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-3">
              Skill {currentSkillIdx + 1} of {quizSets.length} · {currentSkillMeta?.name || "Placement Quiz"}
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">
              Verifying: {currentSkillMeta?.name}
            </h2>
            <p className="text-slate-400 text-xs">
              Question {currentQuestionIdx + 1} of {currentSet.questions.length} for this skill
            </p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Overall Progress</span>
              <span>{Math.round(overallProgress)}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-500 via-indigo-500 to-cyan-500 rounded-full transition-all duration-300"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-sm p-6 space-y-5">
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {currentQuestionIdx + 1}
              </span>
              <p className="text-white font-medium text-base leading-relaxed">
                {currentQuestion.questionText}
              </p>
            </div>

            {/* Options or Fill In */}
            {currentQuestion.questionType === "multiple_choice" ? (
              <div className="space-y-2.5 pl-9">
                {currentQuestion.options?.map((opt) => {
                  const isSelected = answers[currentQuestion._id] === opt.id;
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => handleAnswer(currentQuestion._id, opt.id)}
                      className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl border text-sm transition-all ${
                        isSelected
                          ? "border-brand-500 bg-brand-500/15 text-brand-200 shadow-sm"
                          : "border-slate-800 bg-slate-800/40 text-slate-300 hover:border-slate-700 hover:bg-slate-800/70"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-brand-500 bg-brand-500 text-white" : "border-slate-600"
                        }`}
                      >
                        {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                      </span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="pl-9">
                <input
                  type="text"
                  placeholder="Type your answer..."
                  value={answers[currentQuestion._id] ?? ""}
                  onChange={(e) => handleAnswer(currentQuestion._id, e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>
            )}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePrevQuestion}
              disabled={currentSkillIdx === 0 && currentQuestionIdx === 0}
              className="px-5 py-2.5 rounded-xl border border-slate-800 text-slate-400 text-sm font-medium hover:bg-slate-800/60 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              &larr; Previous
            </button>

            {overallQuestionNumber < totalQuestions ? (
              <button
                type="button"
                onClick={handleNextQuestion}
                className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors"
              >
                Next &rarr;
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="px-7 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold shadow-lg shadow-brand-500/25 active:scale-95 transition-all"
              >
                Submit & Grade Quiz
              </button>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: EVALUATING */}
      {step === "evaluating" && (
        <div className="flex flex-col items-center gap-6 animate-fade-in text-center">
          <div className="relative w-24 h-24">
            <div className="absolute inset-0 rounded-full border-4 border-brand-500/20 border-t-brand-500 animate-spin" />
            <div
              className="absolute inset-3 rounded-full border-4 border-indigo-500/20 border-b-indigo-500 animate-spin"
              style={{ animationDirection: "reverse", animationDuration: "1.5s" }}
            />
            <div className="absolute inset-0 flex items-center justify-center text-3xl">
              ⚡
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Grading your skill quizzes...</h2>
            <p className="text-slate-400 text-sm mt-1">Calibrating your personalized course unlocks</p>
          </div>
        </div>
      )}

      {/* STEP 4: MASTERY RESULTS */}
      {step === "result" && evalResult && (
        <div className="w-full max-w-xl animate-fade-in space-y-6 text-center">
          {/* Celebratory Icon */}
          <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-tr from-brand-600 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-[0_0_40px_rgba(37,99,235,0.4)] text-3xl">
            🏆
          </div>

          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Placement Verified!</h1>
            <p className="text-slate-400 text-sm mt-1 max-w-md mx-auto">
              Your skill profile is ready. Here is what we confirmed from your placement quiz:
            </p>
          </div>

          {/* Verdicts List */}
          <div className="space-y-2.5 max-h-72 overflow-y-auto p-1 text-left">
            {evalResult.verdicts.map((v) => (
              <div
                key={v.skillId}
                className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                  v.passed
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                    : "bg-slate-900/60 border-slate-800 text-slate-400"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">{v.skillName}</span>
                    {v.passed ? (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        Mastered
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
                        Needs Foundation
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Score: {v.score}/{v.total} ({v.percentage}%) · {v.passed ? "Unlocked prerequisites" : "Below 70% threshold"}
                  </p>
                </div>

                <div className="text-xl font-bold">
                  {v.passed ? "✅" : "📚"}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Summary */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 flex justify-around">
            <div>
              <p className="text-lg font-bold text-emerald-400">{evalResult.masteredSkillIds.length}</p>
              <p className="uppercase tracking-wider text-[10px]">Skills Mastered</p>
            </div>
            <div className="w-px h-8 bg-slate-800" />
            <div>
              <p className="text-lg font-bold text-slate-300">{evalResult.failedSkillIds.length}</p>
              <p className="uppercase tracking-wider text-[10px]">To Learn</p>
            </div>
          </div>

          {/* CTA */}
          <button
            type="button"
            onClick={() => router.push("/courses")}
            className="w-full py-4 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm shadow-xl shadow-brand-500/30 active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            Go to Course Catalog
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
