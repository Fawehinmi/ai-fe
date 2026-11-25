import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeading, SitePage } from "@/components/site/SiteChrome";
import { totalTime } from "@/components/site/course-format";
import { getShortCourses, naira } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Short courses | AI-BBI",
  description: "Focused AI courses you can take on your own, at your own pace. Some are free.",
};

export default async function ShortCoursesPage() {
  const courses = (await getShortCourses()) ?? [];
  return (
    <SitePage>
      <SiteHeading title="Short courses" intro="Learn one skill at your own pace. Pay once, keep access, and try the free lessons before you buy." />
      {courses.length === 0 ? (
        <p className="text-muted-foreground">New courses are on the way. Check back soon.</p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {courses.map((course) => (
            <li key={course._id}>
              <Link href={`/short-courses/${course._id}`} className="group grid gap-2 py-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8">
                <span className="min-w-0">
                  <span className="block text-lg font-semibold text-foreground group-hover:text-primary">{course.title}</span>
                  {course.description && <span className="mt-1 block max-w-2xl text-muted-foreground">{course.description}</span>}
                  <span className="mt-2 block text-sm text-muted-foreground">
                    {[course.level, `${course.lessons} lesson${course.lessons === 1 ? "" : "s"}`, totalTime(course.minutes), course.programme ? `part of ${course.programme.title}` : ""]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </span>
                <span className="text-lg font-semibold text-foreground sm:text-right">{course.price ? naira(course.price) : "Free"}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SitePage>
  );
}
