"use client";

import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button, Card, CardHeader, Field, Input, useErrorDialog } from "@/components/ui";
import { SelectInput } from "@/components/ui/SelectInput";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  isQuestionActivity,
  REVEAL_LABELS,
  updateActivity,
  type Activity,
  type ActivityInput,
  type CourseSection,
  type GradeCategory,
  type RevealPolicy,
} from "@/lib/api/activities";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-3 border-t border-border pt-4 first:border-t-0 first:pt-0">
      <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</legend>
      {children}
    </fieldset>
  );
}

function Check({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm">
      <input type="checkbox" className="mt-0.5 size-4" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>
        <span className="block text-foreground">{label}</span>
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </span>
    </label>
  );
}

const toNumberOrNull = (value: string) => (value.trim() === "" ? null : Number.parseInt(value, 10));

export function ActivitySettingsCard({ activity, sections, onSaved }: { activity: Activity; sections: CourseSection[]; onSaved: (activity: Activity) => void }) {
  const showError = useErrorDialog();
  const questionKind = isQuestionActivity(activity.kind);

  const [title, setTitle] = useState(activity.title);
  const [sectionId, setSectionId] = useState(activity.sectionId);
  const [category, setCategory] = useState<GradeCategory>(activity.category);
  const [isRequired, setIsRequired] = useState(activity.isRequired);
  const [passPercent, setPassPercent] = useState(String(activity.passPercent));
  const [opensWeek, setOpensWeek] = useState(activity.opensWeek ? String(activity.opensWeek) : "");
  const [dueWeek, setDueWeek] = useState(activity.dueWeek ? String(activity.dueWeek) : "");
  const [dueDay, setDueDay] = useState(String(activity.dueDayOffset));
  const [dueTime, setDueTime] = useState(activity.dueTime);
  const [timeLimit, setTimeLimit] = useState(activity.timeLimitMinutes ? String(activity.timeLimitMinutes) : "");
  const [attempts, setAttempts] = useState(String(activity.maxAttempts));
  const [shuffle, setShuffle] = useState(activity.shuffleQuestions);
  const [reveal, setReveal] = useState<RevealPolicy>(activity.revealAnswers);
  const [maxPoints, setMaxPoints] = useState(String(activity.maxPoints));
  const [formats, setFormats] = useState(activity.submission.acceptedFormats.join(", "));
  const [maxFiles, setMaxFiles] = useState(String(activity.submission.maxFiles));
  const [allowFiles, setAllowFiles] = useState(activity.submission.allowFiles);
  const [allowLinks, setAllowLinks] = useState(activity.submission.allowLinks);
  const [allowText, setAllowText] = useState(activity.submission.allowText);
  const [allowLate, setAllowLate] = useState(activity.latePolicy.allowLate);
  const [penaltyPerDay, setPenaltyPerDay] = useState(String(activity.latePolicy.penaltyPerDay));
  const [maxPenalty, setMaxPenalty] = useState(String(activity.latePolicy.maxPenalty));
  const [allowResubmission, setAllowResubmission] = useState(activity.allowResubmission);
  const [peer, setPeer] = useState(activity.selfPacedPeerReview);
  const [holdGrades, setHoldGrades] = useState(activity.holdGrades);
  const [saving, setSaving] = useState(false);

  const payload: ActivityInput = {
    title: title.trim(),
    sectionId,
    category,
    isRequired,
    passPercent: Number(passPercent) || 0,
    opensWeek: toNumberOrNull(opensWeek),
    dueWeek: toNumberOrNull(dueWeek),
    dueDayOffset: Number(dueDay),
    dueTime,
    holdGrades,
    ...(questionKind
      ? { timeLimitMinutes: toNumberOrNull(timeLimit), maxAttempts: Number(attempts) || 0, shuffleQuestions: shuffle, revealAnswers: reveal }
      : {
          ...(activity.rubric.length ? {} : { maxPoints: Number(maxPoints) || 0 }),
          submission: {
            allowFiles,
            allowLinks,
            allowText,
            acceptedFormats: formats.split(",").map((item) => item.trim().replace(/^\./, "").toLowerCase()).filter(Boolean),
            maxFiles: Number(maxFiles) || 1,
          },
          latePolicy: { allowLate, penaltyPerDay: Number(penaltyPerDay) || 0, maxPenalty: Number(maxPenalty) || 0 },
          allowResubmission,
          selfPacedPeerReview: peer,
        }),
  };

  const original: ActivityInput = {
    title: activity.title,
    sectionId: activity.sectionId,
    category: activity.category,
    isRequired: activity.isRequired,
    passPercent: activity.passPercent,
    opensWeek: activity.opensWeek ?? null,
    dueWeek: activity.dueWeek ?? null,
    dueDayOffset: activity.dueDayOffset,
    dueTime: activity.dueTime,
    holdGrades: activity.holdGrades,
    ...(questionKind
      ? {
          timeLimitMinutes: activity.timeLimitMinutes ?? null,
          maxAttempts: activity.maxAttempts,
          shuffleQuestions: activity.shuffleQuestions,
          revealAnswers: activity.revealAnswers,
        }
      : {
          ...(activity.rubric.length ? {} : { maxPoints: activity.maxPoints }),
          submission: activity.submission,
          latePolicy: activity.latePolicy,
          allowResubmission: activity.allowResubmission,
          selfPacedPeerReview: activity.selfPacedPeerReview,
        }),
  };
  const dirty = JSON.stringify(payload) !== JSON.stringify(original);

  async function save() {
    setSaving(true);
    try {
      onSaved(await updateActivity(activity._id, payload));
      toast.success("Settings saved");
    } catch (error) {
      showError({ title: "The settings weren't saved", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader title="Settings" />
      <div className="mt-4 space-y-5">
        <Group title="Details">
          <Field label="Title" htmlFor="activity-title">
            <Input id="activity-title" value={title} onChange={(event) => setTitle(event.target.value)} />
          </Field>
          <Field label="Module" htmlFor="activity-module">
            <SelectInput id="activity-module" value={sectionId} onChange={(event) => setSectionId(event.target.value)}>
              {sections.map((section) => (
                <option key={section._id} value={section._id}>
                  {section.weekNumber ? `Week ${section.weekNumber}: ` : ""}
                  {section.title}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Counts towards" htmlFor="activity-category">
            <SelectInput id="activity-category" value={category} onChange={(event) => setCategory(event.target.value as GradeCategory)}>
              {CATEGORIES.map((option) => (
                <option key={option} value={option}>
                  {CATEGORY_LABELS[option]}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Pass mark (%)" htmlFor="activity-pass">
            <Input id="activity-pass" type="number" min={0} max={100} value={passPercent} onChange={(event) => setPassPercent(event.target.value)} />
          </Field>
          <Check label="Required to pass the course" checked={isRequired} onChange={setIsRequired} />
        </Group>

        <Group title="Schedule for cohorts">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Opens in week" htmlFor="activity-opens">
              <Input id="activity-opens" type="number" min={1} placeholder="Now" value={opensWeek} onChange={(event) => setOpensWeek(event.target.value)} />
            </Field>
            <Field label="Due in week" htmlFor="activity-due">
              <Input id="activity-due" type="number" min={1} placeholder="No deadline" value={dueWeek} onChange={(event) => setDueWeek(event.target.value)} />
            </Field>
          </div>
          {dueWeek && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Day of that week" htmlFor="activity-day">
                <SelectInput id="activity-day" value={dueDay} onChange={(event) => setDueDay(event.target.value)}>
                  {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                    <option key={day} value={day}>
                      Day {day + 1}
                    </option>
                  ))}
                </SelectInput>
              </Field>
              <Field label="Time (Lagos)" htmlFor="activity-time">
                <Input id="activity-time" type="time" value={dueTime} onChange={(event) => setDueTime(event.target.value)} />
              </Field>
            </div>
          )}
          <p className="text-xs text-muted-foreground">Day 1 is the weekday the cohort started on. Self-paced learners have no deadlines.</p>
        </Group>

        {questionKind ? (
          <Group title="Test rules">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Time limit (minutes)" htmlFor="activity-limit">
                <Input id="activity-limit" type="number" min={1} placeholder="None" value={timeLimit} onChange={(event) => setTimeLimit(event.target.value)} />
              </Field>
              <Field label="Attempts" htmlFor="activity-attempts" hint="0 means unlimited">
                <Input id="activity-attempts" type="number" min={0} max={20} value={attempts} onChange={(event) => setAttempts(event.target.value)} />
              </Field>
            </div>
            <Field label="Show correct answers" htmlFor="activity-reveal">
              <SelectInput id="activity-reveal" value={reveal} onChange={(event) => setReveal(event.target.value as RevealPolicy)}>
                {(Object.keys(REVEAL_LABELS) as RevealPolicy[]).map((option) => (
                  <option key={option} value={option}>
                    {REVEAL_LABELS[option]}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Check label="Shuffle the questions for each learner" checked={shuffle} onChange={setShuffle} />
          </Group>
        ) : (
          <>
            <Group title="Handing in">
              {!activity.rubric.length && (
                <Field label="Total marks" htmlFor="activity-max">
                  <Input id="activity-max" type="number" min={1} value={maxPoints} onChange={(event) => setMaxPoints(event.target.value)} />
                </Field>
              )}
              <Check label="Files" checked={allowFiles} onChange={setAllowFiles} />
              {allowFiles && (
                <div className="grid grid-cols-[1fr_5rem] gap-3 pl-7">
                  <Field label="File types" htmlFor="activity-formats" hint="Empty means any type">
                    <Input id="activity-formats" placeholder="pdf, docx, ipynb" value={formats} onChange={(event) => setFormats(event.target.value)} />
                  </Field>
                  <Field label="Up to" htmlFor="activity-files">
                    <Input id="activity-files" type="number" min={1} max={10} value={maxFiles} onChange={(event) => setMaxFiles(event.target.value)} />
                  </Field>
                </div>
              )}
              <Check label="Links (GitHub, Colab, demo video)" checked={allowLinks} onChange={setAllowLinks} />
              <Check label="Written answer in the page" checked={allowText} onChange={setAllowText} />
            </Group>
            <Group title="Late work and resubmission">
              <Check label="Accept late work" checked={allowLate} onChange={setAllowLate} />
              {allowLate && (
                <div className="grid grid-cols-2 gap-3 pl-7">
                  <Field label="Off per day (%)" htmlFor="activity-penalty">
                    <Input id="activity-penalty" type="number" min={0} max={100} value={penaltyPerDay} onChange={(event) => setPenaltyPerDay(event.target.value)} />
                  </Field>
                  <Field label="At most (%)" htmlFor="activity-cap">
                    <Input id="activity-cap" type="number" min={0} max={100} value={maxPenalty} onChange={(event) => setMaxPenalty(event.target.value)} />
                  </Field>
                </div>
              )}
              <Check label="Staff can return work once for changes" checked={allowResubmission} onChange={setAllowResubmission} />
              <Check
                label="Peer review for self-paced learners"
                hint="Two classmates review each project. Cohort learners are always marked by staff."
                checked={peer}
                onChange={setPeer}
              />
            </Group>
          </>
        )}

        <Group title="Grades">
          <Check label="Hold grades until I release them" hint="Learners see nothing until you release all grades together." checked={holdGrades} onChange={setHoldGrades} />
        </Group>

        <Button fullWidth variant="secondary" loading={saving} disabled={!dirty || !title.trim()} onClick={save}>
          Save settings
        </Button>
      </div>
    </Card>
  );
}
