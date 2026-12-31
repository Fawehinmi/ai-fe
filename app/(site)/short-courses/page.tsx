import type { Metadata } from "next";
import { List, RowLink } from "@/components/ui";
import { SitePage } from "@/components/site/SiteChrome";
import { totalTime } from "@/components/site/course-format";
import { getShortCourses, naira } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Short courses | AI-BBI",
  description: "Focused AI courses you can take on your own, at your own pace. Some are free.",
};

export default async function ShortCoursesPage() {
  const courses = (await getShortCourses()) ?? [];
  return (
    <SitePage title="Short courses" intro="Learn one skill at your own pace. Pay once, keep access, and try the free lessons before you buy.">
      {courses.length === 0 ? (
        <p className="text-muted-foreground">New courses are on the way. Check back soon.</p>
      ) : (
        <List>
          {courses.map((course) => (
            <li key={course._id}>
              <RowLink href={`/short-courses/${course._id}`} className="flex-col sm:flex-row sm:px-6 sm:py-5">
                <span className="w-full min-w-0">
                  <span className="block text-lg font-medium text-foreground">{course.title}</span>
                  {course.description && <span className="mt-1 block max-w-2xl text-muted-foreground">{course.description}</span>}
                  <span className="mt-2 block text-sm text-muted-foreground">
                    {[course.level, `${course.lessons} lesson${course.lessons === 1 ? "" : "s"}`, totalTime(course.minutes), course.programme ? `part of ${course.programme.title}` : ""]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </span>
                <span className="w-full shrink-0 font-medium tabular-nums text-foreground sm:w-28 sm:text-right">{course.price ? naira(course.price) : "Free"}</span>
              </RowLink>
            </li>
          ))}
        </List>
      )}
    </SitePage>
  );
}
