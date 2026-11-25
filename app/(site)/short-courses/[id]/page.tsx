import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui";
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
    <SitePage>
      <Link href="/short-courses" className="text-sm text-muted-foreground hover:text-foreground">
        All short courses
      </Link>
      <div className="mt-6 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{course.title}</h1>
          {course.description && <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{course.description}</p>}
          {course.skills.length > 0 && (
            <p className="mt-6 text-foreground">
              <span className="font-semibold">You will learn: </span>
              {course.skills.join(", ")}.
            </p>
          )}
          {course.instructors.length > 0 && <p className="mt-2 text-muted-foreground">Taught by {course.instructors.join(" and ")}.</p>}

          <section aria-labelledby="outline" className="mt-12">
            <h2 id="outline" className="text-xl font-semibold text-foreground">
              What&apos;s inside
            </h2>
            <ol className="mt-4 space-y-6">
              {course.outline.map((module) => (
                <li key={module._id}>
                  <h3 className="font-semibold text-foreground">{module.title}</h3>
                  {module.description && <p className="mt-1 text-sm text-muted-foreground">{module.description}</p>}
                  <ul className="mt-2 divide-y divide-border border-y border-border">
                    {module.lessons.map((lesson) => (
                      <li key={lesson._id} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                        <span className="text-foreground">{lesson.title}</span>
                        <span className="shrink-0 text-muted-foreground">
                          {[LESSON_TYPES[lesson.contentType] ?? lesson.contentType, lesson.minutes ? `${lesson.minutes} min` : "", lesson.isFree ? "free preview" : ""]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="rounded-md border border-border bg-surface p-6 lg:sticky lg:top-24">
          <p className="text-3xl font-semibold text-foreground">{course.price ? naira(course.price) : "Free"}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {[`${course.lessons} lessons`, totalTime(course.minutes), course.level].filter(Boolean).join(", ")}
          </p>
          <ButtonLink href={`/courses/${course._id}`} className="mt-5 w-full justify-center">
            {course.price ? "Enroll now" : "Start free"}
          </ButtonLink>
          <p className="mt-3 text-xs text-muted-foreground">
            {course.price ? "Pay by card, transfer or USSD through Paystack. " : ""}
            {freeLessons ? `Try ${freeLessons} free lesson${freeLessons === 1 ? "" : "s"} first.` : "You'll need an account, which is free."}
          </p>
          {course.programme && (
            <p className="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">
              Also part of{" "}
              <Link href={`/programmes/${course.programme.slug}`} className="font-medium text-primary underline underline-offset-2">
                {course.programme.title}
              </Link>
              .
            </p>
          )}
        </aside>
      </div>
    </SitePage>
  );
}
