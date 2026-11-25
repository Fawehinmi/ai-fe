"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import {
  Alert,
  Button,
  Card,
  CheckboxField,
  Chip,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Logo,
  PageLoader,
  Progress,
  Spinner,
  useErrorDialog,
} from "@/components/ui";
import { CheckCircle, ChevronLeft, Compass, Search, XCircle } from "@/components/ui/icons";
import {
  getSkillPlacementQuiz,
  getStudentSkills,
  submitSkillPlacement,
  type Skill,
  type SkillPlacementResult,
  type SkillPlacementSet,
} from "@/lib/api/student";
import { plural } from "@/lib/utils";

type Step = "select" | "quiz" | "checking" | "result" | "unavailable";

export default function OnboardingPage() {
  const router = useRouter();
  const { update } = useSession();
  const showError = useErrorDialog();
  const [step, setStep] = useState<Step>("select");
  const [leaving, setLeaving] = useState(false);

  // Step 1: choose skills
  const [skills, setSkills] = useState<Skill[] | null>(null);
  const [skillsFailed, setSkillsFailed] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  // Step 2: answer questions
  const [sets, setSets] = useState<SkillPlacementSet[]>([]);
  const [setIndex, setSetIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showMissing, setShowMissing] = useState(false);
  const [result, setResult] = useState<SkillPlacementResult | null>(null);

  const loadSkills = useCallback(async () => {
    try {
      setSkills(await getStudentSkills());
    } catch {
      setSkillsFailed(true);
    }
  }, []);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  /** Marks onboarding as finished, refreshes the session, then moves on. */
  async function finishOnboarding(destination: string) {
    setLeaving(true);
    try {
      await fetch("/api/student/onboarding-complete", { method: "POST" });
      await update({ onboardingCompleted: true });
    } catch {
      // Not critical: the learner can carry on, and the next sign-in picks it up.
    }
    router.push(destination);
  }

  const categories = useMemo(
    () => Array.from(new Set((skills ?? []).map((skill) => skill.category).filter(Boolean))).sort(),
    [skills]
  );

  const groups = useMemo(() => {
    const term = query.trim().toLowerCase();
    const map = new Map<string, Skill[]>();
    for (const skill of skills ?? []) {
      const group = skill.category || "General";
      if (category !== "all" && skill.category !== category) continue;
      if (term && !skill.name.toLowerCase().includes(term) && !group.toLowerCase().includes(term)) continue;
      map.set(group, [...(map.get(group) ?? []), skill]);
    }
    return Array.from(map.entries());
  }, [skills, category, query]);

  function toggleSkill(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function selectShown() {
    const shown = groups.flatMap(([, list]) => list.map((skill) => skill._id));
    setSelected((current) => Array.from(new Set([...current, ...shown])));
  }

  async function startCheck() {
    setLoadingQuiz(true);
    try {
      const quiz = await getSkillPlacementQuiz(selected);
      const withQuestions = quiz.filter((set) => set.questions && set.questions.length > 0);
      if (withQuestions.length === 0) {
        setStep("unavailable");
        return;
      }
      setSets(withQuestions);
      setSetIndex(0);
      setQuestionIndex(0);
      setAnswers({});
      setShowMissing(false);
      setStep("quiz");
    } catch (error) {
      showError({ title: "The skill check didn't load", error, actionLabel: "Try again", onAction: startCheck });
    } finally {
      setLoadingQuiz(false);
    }
  }

  // Quiz navigation
  const allQuestions = useMemo(() => sets.flatMap((set) => set.questions), [sets]);
  const currentSet = sets[setIndex];
  const question = currentSet?.questions[questionIndex];
  const position = sets.slice(0, setIndex).reduce((count, set) => count + set.questions.length, 0) + questionIndex + 1;
  const isAnswered = (id: string) => (answers[id] ?? "").trim() !== "";
  const answeredCount = allQuestions.filter((item) => isAnswered(item._id)).length;
  const unansweredCount = allQuestions.length - answeredCount;
  const skillName = (id: string) => skills?.find((skill) => skill._id === id)?.name ?? "Skill check";

  function setAnswer(questionId: string, value: string) {
    setAnswers((current) => ({ ...current, [questionId]: value }));
  }

  function jumpTo(flatIndex: number) {
    let remaining = flatIndex;
    for (let i = 0; i < sets.length; i++) {
      const count = sets[i].questions.length;
      if (remaining < count) {
        setSetIndex(i);
        setQuestionIndex(remaining);
        return;
      }
      remaining -= count;
    }
  }

  async function submitAnswers() {
    const firstMissing = allQuestions.findIndex((item) => !isAnswered(item._id));
    if (firstMissing !== -1) {
      setShowMissing(true);
      jumpTo(firstMissing);
      return;
    }
    setStep("checking");
    try {
      const payload = {
        results: sets.map((set) => ({
          skillId: set.skillId,
          answers: set.questions.map((item) => ({ questionId: item._id, answer: answers[item._id] ?? "" })),
        })),
      };
      setResult(await submitSkillPlacement(payload));
      // The backend has already marked onboarding complete; refresh the session to match.
      await update({ onboardingCompleted: true }).catch(() => undefined);
      setStep("result");
    } catch (error) {
      setStep("quiz");
      showError({ title: "Your answers weren't submitted", error, actionLabel: "Try again", onAction: submitAnswers });
    }
  }

  return (
    <div className="min-h-dvh">
      <header className="border-b border-border bg-surface">
        <div className="page-width flex h-16 items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
      </header>

      <main id="main-content" className="page-width py-10 sm:py-14">
        <div className="mx-auto max-w-3xl">
          {step === "select" && (
            <div className="animate-fade-in">
              <p className="text-sm text-muted-foreground">Step 1 of 2</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">Which of these skills do you already have?</h1>
              <p className="mt-2 max-w-xl text-muted-foreground">
                Pick any you know. You&apos;ll answer a few questions for each one, and every skill you pass unlocks the courses that need it.
              </p>

              {skillsFailed ? (
                <ErrorState
                  title="Skills didn't load"
                  onRetry={() => {
                    setSkillsFailed(false);
                    loadSkills();
                  }}
                />
              ) : !skills ? (
                <PageLoader label="Loading skills" />
              ) : (
                <>
                  <div className="mt-8 space-y-4">
                    <Input
                      type="search"
                      aria-label="Search skills"
                      placeholder="Search skills, for example Python or statistics"
                      icon={<Search />}
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                    />
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      <Chip selected={category === "all"} onClick={() => setCategory("all")} count={skills.length}>
                        All
                      </Chip>
                      {categories.map((name) => (
                        <Chip key={name} selected={category === name} onClick={() => setCategory(name)}>
                          {name}
                        </Chip>
                      ))}
                    </div>
                  </div>

                  {groups.length === 0 ? (
                    <EmptyState className="mt-6" title="No skills match your search" description="Try a different word, or clear the search." />
                  ) : (
                    <div className="mt-8 space-y-8">
                      <div className="flex justify-end">
                        <Button variant="ghost" size="sm" onClick={selectShown}>
                          Select all shown
                        </Button>
                      </div>
                      {groups.map(([group, list]) => (
                        <section key={group} aria-label={group}>
                          <div className="flex items-baseline justify-between gap-3">
                            <h2 className="text-base font-semibold text-foreground">{group}</h2>
                            <span className="text-sm text-muted-foreground">
                              {list.filter((skill) => selected.includes(skill._id)).length} of {list.length} selected
                            </span>
                          </div>
                          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                            {list.map((skill) => (
                              <CheckboxField
                                key={skill._id}
                                label={skill.name}
                                description={skill.description}
                                checked={selected.includes(skill._id)}
                                onChange={() => toggleSkill(skill._id)}
                              />
                            ))}
                          </div>
                        </section>
                      ))}
                    </div>
                  )}

                  <div className="sticky bottom-0 mt-10 border-t border-border bg-background py-4">
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                      {selected.length > 0 ? (
                        <Button variant="ghost" onClick={() => setSelected([])}>
                          Clear selection
                        </Button>
                      ) : (
                        <span className="text-sm text-muted-foreground">New to all of these? Start with the foundation courses.</span>
                      )}
                      {selected.length === 0 ? (
                        <Button size="lg" loading={leaving} onClick={() => finishOnboarding("/courses")}>
                          Start with foundation courses
                        </Button>
                      ) : (
                        <Button size="lg" loading={loadingQuiz} onClick={startCheck}>
                          Check {plural(selected.length, "skill")}
                        </Button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {step === "quiz" && currentSet && question && (
            <div className="animate-fade-in">
              <p className="text-sm text-muted-foreground">Step 2 of 2</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{skillName(currentSet.skillId)}</h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Skill {setIndex + 1} of {sets.length}, question {questionIndex + 1} of {currentSet.questions.length}
              </p>

              <div className="mt-5 flex items-center gap-3">
                <Progress value={(answeredCount / Math.max(allQuestions.length, 1)) * 100} label="Questions answered" />
                <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                  {answeredCount}/{allQuestions.length}
                </span>
              </div>

              <Card className="mt-6">
                {question.questionType === "multiple_choice" ? (
                  <fieldset>
                    <legend className="text-base font-medium leading-relaxed text-foreground">{question.questionText}</legend>
                    <div className="mt-5 space-y-2.5">
                      {question.options?.map((option) => (
                        <label
                          key={option.id}
                          className="flex cursor-pointer items-start gap-3 rounded-md border border-border bg-surface p-3.5 text-sm transition-colors hover:border-border-strong has-checked:border-primary has-checked:bg-primary-soft"
                        >
                          <input
                            type="radio"
                            name={question._id}
                            value={option.id}
                            checked={answers[question._id] === option.id}
                            onChange={() => setAnswer(question._id, option.id)}
                            className="mt-0.5 size-4 shrink-0 cursor-pointer"
                          />
                          <span className="text-foreground">{option.text}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ) : (
                  <Field label={question.questionText} htmlFor={`answer-${question._id}`}>
                    <Input
                      id={`answer-${question._id}`}
                      placeholder="Type your answer"
                      value={answers[question._id] ?? ""}
                      onChange={(event) => setAnswer(question._id, event.target.value)}
                      className="mt-2"
                    />
                  </Field>
                )}
              </Card>

              {showMissing && unansweredCount > 0 && (
                <Alert tone="warning" className="mt-4">
                  Answer every question before you submit.{" "}
                  {unansweredCount === 1 ? "1 question still needs an answer." : `${unansweredCount} questions still need an answer.`}
                </Alert>
              )}

              <div className="mt-6 flex items-center justify-between gap-3">
                <Button variant="secondary" icon={<ChevronLeft />} onClick={() => jumpTo(position - 2)} disabled={position === 1}>
                  Previous
                </Button>
                {position < allQuestions.length ? (
                  <Button onClick={() => jumpTo(position)}>Next question</Button>
                ) : (
                  <Button onClick={submitAnswers}>Submit answers</Button>
                )}
              </div>
            </div>
          )}

          {step === "checking" && (
            <div role="status" className="flex flex-col items-center py-20 text-center">
              <Spinner className="size-7 text-primary" />
              <h1 className="mt-5 text-lg font-semibold text-foreground">Checking your answers</h1>
              <p className="mt-1 text-sm text-muted-foreground">This takes a few seconds.</p>
            </div>
          )}

          {step === "unavailable" && (
            <EmptyState
              icon={<Compass className="size-5" />}
              title="There are no check questions for these skills yet"
              description="You can start learning now. Courses that need these skills stay locked until you finish the courses that teach them."
              action={
                <>
                  <Button loading={leaving} onClick={() => finishOnboarding("/courses")}>
                    Browse courses
                  </Button>
                  <Button variant="secondary" onClick={() => setStep("select")}>
                    Choose different skills
                  </Button>
                </>
              }
            />
          )}

          {step === "result" && result && <Result result={result} leaving={leaving} onContinue={finishOnboarding} />}
        </div>
      </main>
    </div>
  );
}

function Result({
  result,
  leaving,
  onContinue,
}: {
  result: SkillPlacementResult;
  leaving: boolean;
  onContinue: (destination: string) => void;
}) {
  const mastered = result.verdicts.filter((verdict) => verdict.passed).length;

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        {mastered > 0 ? `You've mastered ${plural(mastered, "skill")}` : "Start with the foundation courses"}
      </h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        {mastered > 0
          ? "Courses that need these skills are now unlocked. Anything you didn't pass is taught in your courses."
          : "None of the checked skills passed this time. Your courses will teach them from the beginning."}
      </p>

      <Card padding="none" className="mt-8">
        <ul className="divide-y divide-border">
          {result.verdicts.map((verdict) => (
            <li key={verdict.skillId} className="flex items-center gap-3 px-5 py-4">
              {verdict.passed ? <CheckCircle className="size-5 text-success" /> : <XCircle className="size-5 text-muted-foreground" />}
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">{verdict.skillName}</p>
                <p className="text-sm text-muted-foreground">
                  {verdict.score} of {verdict.total} correct ({verdict.percentage}%)
                </p>
              </div>
              <span className={verdict.passed ? "text-sm font-medium text-success" : "text-sm text-muted-foreground"}>
                {verdict.passed ? "Mastered" : "Not yet"}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button size="lg" loading={leaving} onClick={() => onContinue("/courses")}>
          See your courses
        </Button>
        <Button size="lg" variant="secondary" disabled={leaving} onClick={() => onContinue("/dashboard")}>
          Go to dashboard
        </Button>
      </div>
    </div>
  );
}
