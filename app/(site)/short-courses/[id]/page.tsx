import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, List } from "@/components/ui";
import { SitePage } from "@/components/site/SiteChrome";
import { LESSON_TYPES, totalTime } from "@/components/site/course-format";
import { getShortCourse, naira } from "@/lib/site-data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getShortCourse((await params).id);
  if (!course) return { title: "Course not found | AI-BBI" };
  return { title: `${course.title} | AI-BBI`, description: course.description, openGraph: { title: course.title, description: course.description } };
}

export default async function ShortCoursePage({ params }: Props) {
  const course = await getShortCourse((await params).id);
  if (!course) notFound();
  const freeLessons = course.outline.reduce((sum, module) => sum + module.lessons.filter((lesson) => lesson.isFree).length, 0);

  return (
    <SitePage
      title={course.title}
      intro={course.description}
      back={{ href: "/short-courses", label: "All short courses" }}
      extra={course.instructors.length > 0 && <p className="text-muted-foreground">Taught by {course.instructors.join(" and ")}</p>}
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-16">
        <aside className="rounded-xl border border-border bg-surface p-6 lg:sticky lg:top-24 lg:order-last">
          <p className="text-3xl font-semibold tabular-nums text-foreground">{course.price ? naira(course.price) : "Free"}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {[`${course.lessons} lesson${course.lessons === 1 ? "" : "s"}`, totalTime(course.minutes), course.level].filter(Boolean).join(", ")}
          </p>
          <ButtonLink href={`/courses/${course._id}`} size="lg" fullWidth className="mt-5">
            {course.price ? "Enroll now" : "Start free"}
          </ButtonLink>
          <p className="mt-3 text-sm text-muted-foreground">
            {course.price ? "Pay by card, transfer or USSD through Paystack. " : ""}
            {freeLessons ? `Try ${freeLessons} free lesson${freeLessons === 1 ? "" : "s"} first.` : "You'll need an account, which is free."}
          </p>
          {course.programme && (
            <p className="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">
              Also part of{" "}
              <Link href={`/programmes/${course.programme.slug}`} className="text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground">
                {course.programme.title}
              </Link>
            </p>
          )}
        </aside>

        <div className="min-w-0 space-y-12">
          {course.skills.length > 0 && (
            <section aria-labelledby="skills">
              <h2 id="skills" className="text-xl font-semibold text-foreground">
                What you&apos;ll learn
              </h2>
              <ul className="mt-4 grid gap-x-10 border-t border-border sm:grid-cols-2">
                {course.skills.map((skill) => (
                  <li key={skill} className="border-b border-border py-3 text-foreground">
                    {skill}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="outline">
            <h2 id="outline" className="text-xl font-semibold text-foreground">
              What&apos;s inside
            </h2>
            <ol className="mt-4 space-y-8">
              {course.outline.map((module) => (
                <li key={module._id}>
                  <h3 className="font-medium text-foreground">{module.title}</h3>
                  {module.description && <p className="mt-1 text-sm text-muted-foreground">{module.description}</p>}
                  <List className="mt-3">
                    {module.lessons.map((lesson) => (
                      <li key={lesson._id} className="flex flex-col gap-x-6 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <span className="text-foreground">{lesson.title}</span>
                        <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                          {[LESSON_TYPES[lesson.contentType] ?? lesson.contentType, lesson.minutes ? `${lesson.minutes} min` : ""].filter(Boolean).join(", ")}
                          {lesson.isFree && <span className="font-medium text-foreground">, free preview</span>}
                        </span>
                      </li>
                    ))}
                  </List>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </SitePage>
  );
}
