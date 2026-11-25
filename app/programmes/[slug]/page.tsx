import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge, Card } from "@/components/ui";
import { JoinProgrammePanel } from "@/components/public/JoinProgrammePanel";
import { LEARNING_MODE_LABELS, type LearningMode } from "@/lib/api/cohorts";
import { CERTIFICATE_TYPE_LABELS, type CertificateType } from "@/lib/api/programmes";
import { getProgrammeIntakes, getPublicProgramme } from "@/lib/public-data";
import type { PublicCourse } from "@/lib/public-types";
import { formatMoney } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const programme = await getPublicProgramme(slug);
  return { title: programme?.title ?? "Programme", description: programme?.summary || undefined };
}

export default async function ProgrammeDetailPage({ params }: Props) {
  const { slug } = await params;
  const [programme, intakes] = await Promise.all([getPublicProgramme(slug), getProgrammeIntakes(slug)]);
  if (!programme) notFound();

  const levels = [...programme.levels].sort((a, b) => a.order - b.order);

  return (
    <div className="page-width py-12 sm:py-16">
      <Link href="/programmes" className="text-sm text-muted-foreground hover:text-foreground">
        All programmes
      </Link>

      <div className="mt-4 max-w-3xl">
        <div className="flex flex-wrap gap-2">
          {programme.duration && <Badge>{programme.duration}</Badge>}
          <Badge tone="primary">{CERTIFICATE_TYPE_LABELS[programme.certificateType as CertificateType] ?? "Certificate"}</Badge>
          {programme.learningModes.map((mode) => (
            <Badge key={mode}>{LEARNING_MODE_LABELS[mode as LearningMode] ?? mode}</Badge>
          ))}
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{programme.title}</h1>
        {programme.summary && <p className="mt-4 text-lg text-muted-foreground">{programme.summary}</p>}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
        <div className="space-y-10">
          {programme.description && (
            <section aria-label="About">
              <h2 className="text-xl font-semibold text-foreground">About the programme</h2>
              <div className="mt-3 whitespace-pre-line leading-relaxed text-foreground">{programme.description}</div>
            </section>
          )}

          {programme.learningOutcomes.length > 0 && (
            <section aria-label="What you will learn">
              <h2 className="text-xl font-semibold text-foreground">What you&apos;ll be able to do</h2>
              <ul className="mt-3 space-y-2">
                {programme.learningOutcomes.map((outcome) => (
                  <li key={outcome} className="flex gap-3 text-foreground">
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                    {outcome}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(programme.targetAudience || programme.entryRequirements) && (
            <section aria-label="Who it is for" className="grid gap-6 sm:grid-cols-2">
              {programme.targetAudience && (
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Who it&apos;s for</h2>
                  <p className="mt-2 whitespace-pre-line text-muted-foreground">{programme.targetAudience}</p>
                </div>
              )}
              {programme.entryRequirements && (
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Entry requirements</h2>
                  <p className="mt-2 whitespace-pre-line text-muted-foreground">{programme.entryRequirements}</p>
                </div>
              )}
            </section>
          )}

          {(levels.length > 0 || programme.otherCourses.length > 0) && (
            <section aria-label="Structure">
              <h2 className="text-xl font-semibold text-foreground">Structure</h2>
              <ol className="mt-4 space-y-4">
                {levels.map((level) => (
                  <li key={level._id}>
                    <Card>
                      <h3 className="font-semibold text-foreground">{level.name}</h3>
                      {level.description && <p className="mt-1 text-sm text-muted-foreground">{level.description}</p>}
                      <CourseList courses={level.courses} />
                    </Card>
                  </li>
                ))}
                {programme.otherCourses.length > 0 && (
                  <li>
                    <Card>
                      <h3 className="font-semibold text-foreground">{levels.length ? "Also included" : "Courses"}</h3>
                      <CourseList courses={programme.otherCourses} />
                    </Card>
                  </li>
                )}
              </ol>
            </section>
          )}
        </div>

        <div className="lg:sticky lg:top-24">
          <JoinProgrammePanel programme={{ _id: programme._id, slug: programme.slug, title: programme.title }} intakes={intakes} />
        </div>
      </div>
    </div>
  );
}

function CourseList({ courses }: { courses: PublicCourse[] }) {
  if (courses.length === 0) {
    return <p className="mt-3 text-sm text-muted-foreground">Courses for this level are being prepared.</p>;
  }
  return (
    <ul className="mt-3 divide-y divide-border">
      {[...courses]
        .sort((a, b) => a.order - b.order)
        .map((course) => (
          <li key={course._id} className="flex items-start justify-between gap-4 py-3">
            <div className="min-w-0">
              <Link href={`/courses/${course._id}`} className="font-medium text-foreground hover:text-primary">
                {course.title}
              </Link>
              {course.description && <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{course.description}</p>}
            </div>
            <span className="shrink-0 text-sm text-muted-foreground">{course.price > 0 ? formatMoney(course.price) : "Free"}</span>
          </li>
        ))}
    </ul>
  );
}
