"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, Card, CardHeader, EmptyState, Field, Input, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import { applyToCohort, EXPERIENCE_LABELS, type ProgrammingExperience } from "@/lib/api/applications";
import { LEARNING_MODE_LABELS, type LearningMode } from "@/lib/api/cohorts";
import { fetchProgrammeIntakes, fetchPublicProgramme } from "@/lib/api/public-programmes";
import type { IntakeCohort, PublicProgramme } from "@/lib/public-types";
import { formatDate, formatMoney } from "@/lib/utils";

const MIN_MOTIVATION = 30;

export default function ApplyPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ApplyForm />
    </Suspense>
  );
}

function ApplyForm() {
  const { cohortId } = useParams<{ cohortId: string }>();
  const searchParams = useSearchParams();
  const slug = searchParams.get("programme");
  const router = useRouter();
  const showError = useErrorDialog();

  const [programme, setProgramme] = useState<PublicProgramme | null>(null);
  const [cohort, setCohort] = useState<IntakeCohort | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "closed">("loading");

  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [education, setEducation] = useState("");
  const [occupation, setOccupation] = useState("");
  const [experience, setExperience] = useState<ProgrammingExperience>("none");
  const [motivation, setMotivation] = useState("");
  const [howHeard, setHowHeard] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!slug) {
      setState("closed");
      return;
    }
    Promise.all([fetchPublicProgramme(slug), fetchProgrammeIntakes(slug)])
      .then(([programmeData, intakes]) => {
        const match = intakes.cohorts.find((item) => item._id === cohortId) ?? null;
        setProgramme(programmeData);
        setCohort(match);
        setState(match ? "ready" : "closed");
      })
      .catch(() => setState("closed"));
  }, [slug, cohortId]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    try {
      const application = await applyToCohort(cohortId, {
        phone: phone.trim(),
        location: location.trim(),
        education: education.trim(),
        occupation: occupation.trim() || undefined,
        programmingExperience: experience,
        motivation: motivation.trim(),
        howHeard: howHeard.trim() || undefined,
      });
      toast.success("Application sent");
      router.push(`/applications/${application._id}`);
    } catch (error) {
      setSending(false);
      showError({ title: "Your application wasn't sent", error });
    }
  }

  if (state === "loading") return <PageLoader />;

  if (state === "closed" || !programme || !cohort) {
    return (
      <Card>
        <EmptyState
          title="This cohort isn't taking applications"
          description="Applications may have closed. Check the programme page for other dates."
          action={
            <Link href={slug ? `/programmes/${slug}` : "/programmes"} className="font-medium text-primary hover:underline">
              Back to the programme
            </Link>
          }
        />
      </Card>
    );
  }

  const motivationLength = motivation.trim().length;

  return (
    <>
      <PageHeader title={`Apply to ${programme.title}`} description={`${cohort.name} cohort, starting ${formatDate(cohort.startDate)}`} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <Card>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone number" htmlFor="apply-phone">
                <Input id="apply-phone" type="tel" required autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
              </Field>
              <Field label="City and state" htmlFor="apply-location">
                <Input id="apply-location" required placeholder="Ikeja, Lagos" value={location} onChange={(event) => setLocation(event.target.value)} />
              </Field>
              <Field label="Highest qualification" htmlFor="apply-education">
                <Input
                  id="apply-education"
                  required
                  placeholder="BSc Physics, OND, WAEC"
                  value={education}
                  onChange={(event) => setEducation(event.target.value)}
                />
              </Field>
              <Field label="Current work or study (optional)" htmlFor="apply-occupation">
                <Input id="apply-occupation" value={occupation} onChange={(event) => setOccupation(event.target.value)} />
              </Field>
            </div>

            <Field label="Programming experience" htmlFor="apply-experience">
              <SelectInput
                id="apply-experience"
                value={experience}
                onChange={(event) => setExperience(event.target.value as ProgrammingExperience)}
              >
                {(Object.keys(EXPERIENCE_LABELS) as ProgrammingExperience[]).map((level) => (
                  <option key={level} value={level}>
                    {EXPERIENCE_LABELS[level]}
                  </option>
                ))}
              </SelectInput>
            </Field>

            <Field label="Why do you want to join, and what do you hope to build?" htmlFor="apply-motivation">
              <TextArea
                id="apply-motivation"
                required
                rows={6}
                value={motivation}
                onChange={(event) => setMotivation(event.target.value)}
              />
              <p className="mt-1.5 text-xs text-muted-foreground">
                {motivationLength < MIN_MOTIVATION
                  ? `At least ${MIN_MOTIVATION} characters. ${MIN_MOTIVATION - motivationLength} to go.`
                  : `${motivationLength} characters.`}
              </p>
            </Field>

            <Field label="How did you hear about us? (optional)" htmlFor="apply-heard">
              <Input id="apply-heard" value={howHeard} onChange={(event) => setHowHeard(event.target.value)} />
            </Field>

            <div className="flex justify-end">
              <Button type="submit" size="lg" loading={sending} disabled={motivationLength < MIN_MOTIVATION}>
                Send application
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <CardHeader title="What happens next" />
          <ol className="mt-3 list-decimal space-y-3 pl-5 text-sm text-muted-foreground">
            <li>Take a short placement test, so we know which level to start you at.</li>
            <li>We review your application and email you a decision.</li>
            <li>If you&apos;re offered a place, pay within 14 days to confirm it.</li>
          </ol>
          <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Mode</dt>
              <dd className="text-foreground">{LEARNING_MODE_LABELS[cohort.mode as LearningMode] ?? cohort.mode}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Fee</dt>
              <dd className="text-foreground">{cohort.price > 0 ? formatMoney(cohort.price) : "Free"}</dd>
            </div>
            {cohort.instalmentCount > 1 && cohort.price > 0 && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Payment</dt>
                <dd className="text-foreground">In {cohort.instalmentCount} parts</dd>
              </div>
            )}
          </dl>
        </Card>
      </div>
    </>
  );
}
