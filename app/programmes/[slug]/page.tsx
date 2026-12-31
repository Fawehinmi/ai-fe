import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SitePage } from "@/components/site/SiteChrome";
import { List, RowLink, RowText } from "@/components/ui";
import { JoinProgrammePanel } from "@/components/public/JoinProgrammePanel";
import { LEARNING_MODE_LABELS, type LearningMode } from "@/lib/api/cohorts";
import { CERTIFICATE_TYPE_LABELS, type CertificateType } from "@/lib/api/programmes";
import { getProgrammeIntakes, getPublicProgramme } from "@/lib/public-data";
import type { PublicCourse } from "@/lib/public-types";
import { formatMoney } from "@/lib/utils";

const heading = "text-xl font-semibold text-foreground";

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

  const facts = [
    { label: "Length", value: programme.duration },
    { label: "Classes", value: programme.learningModes.map((mode, index) => (index ? (LEARNING_MODE_LABELS[mode as LearningMode] ?? mode).toLowerCase() : (LEARNING_MODE_LABELS[mode as LearningMode] ?? mode))).join(" or ") },
    { label: "Certificate", value: CERTIFICATE_TYPE_LABELS[programme.certificateType as CertificateType] ?? "Certificate" },
  ].filter((fact) => fact.value);

  return (
    <SitePage
      title={programme.title}
      intro={programme.summary}
      back={{ href: "/programmes", label: "All programmes" }}
      extra={
        <dl className="flex flex-wrap gap-x-12 gap-y-4 border-t border-border pt-6">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-muted-foreground">{fact.label}</dt>
              <dd className="mt-0.5 font-medium text-foreground">{fact.value}</dd>
            </div>
          ))}
        </dl>
      }
    >
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:order-last">
          <JoinProgrammePanel programme={{ _id: programme._id, slug: programme.slug, title: programme.title }} intakes={intakes} />
        </div>

        <div className="min-w-0 space-y-12">
          {programme.description && (
            <section aria-labelledby="about">
              <h2 id="about" className={heading}>
                About the programme
              </h2>
              <p className="mt-4 max-w-[65ch] whitespace-pre-line leading-7 text-foreground">{programme.description}</p>
            </section>
          )}

          {programme.learningOutcomes.length > 0 && (
            <section aria-labelledby="outcomes">
              <h2 id="outcomes" className={heading}>
                What you&apos;ll be able to do
              </h2>
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {programme.learningOutcomes.map((outcome) => (
                  <li key={outcome} className="py-3 text-foreground">
                    {outcome}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(levels.length > 0 || programme.otherCourses.length > 0) && (
            <section aria-labelledby="structure">
              <h2 id="structure" className={heading}>
                Structure
              </h2>
              <ol className="mt-4 space-y-8">
                {levels.map((level) => (
                  <li key={level._id}>
                    <h3 className="font-medium text-foreground">{level.name}</h3>
                    {level.description && <p className="mt-1 text-sm text-muted-foreground">{level.description}</p>}
                    <CourseList courses={level.courses} />
                  </li>
                ))}
                {programme.otherCourses.length > 0 && (
                  <li>
                    <h3 className="font-medium text-foreground">{levels.length ? "Also included" : "Courses"}</h3>
                    <CourseList courses={programme.otherCourses} />
                  </li>
                )}
              </ol>
            </section>
          )}

          {(programme.targetAudience || programme.entryRequirements) && (
            <div className="grid gap-x-10 gap-y-8 border-t border-border pt-10 sm:grid-cols-2">
              {programme.targetAudience && (
                <section aria-labelledby="audience">
                  <h2 id="audience" className="font-medium text-foreground">
                    Who it&apos;s for
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-muted-foreground">{programme.targetAudience}</p>
                </section>
              )}
              {programme.entryRequirements && (
                <section aria-labelledby="requirements">
                  <h2 id="requirements" className="font-medium text-foreground">
                    Entry requirements
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-muted-foreground">{programme.entryRequirements}</p>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </SitePage>
  );
}

function CourseList({ courses }: { courses: PublicCourse[] }) {
  if (courses.length === 0) {
    return <p className="mt-3 text-sm text-muted-foreground">Courses for this level are being prepared.</p>;
  }
  return (
    <List className="mt-3">
      {[...courses]
        .sort((a, b) => a.order - b.order)
        .map((course) => (
          <li key={course._id}>
            <RowLink href={`/courses/${course._id}`}>
              <RowText title={course.title} detail={course.description && <span className="line-clamp-2">{course.description}</span>} />
              <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{course.price > 0 ? formatMoney(course.price) : "Free"}</span>
            </RowLink>
          </li>
        ))}
    </List>
  );
}
