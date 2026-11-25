import { Badge, ButtonLink, Card } from "@/components/ui";
import { Lock, Unlock } from "@/components/ui/icons";
import { exampleCourses } from "@/content/landing";

export default function CoursesPreview({ signedIn }: { signedIn: boolean }) {
  return (
    <section id="courses" className="scroll-mt-20 border-t border-border">
      <div className="page-width py-16 sm:py-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">Courses that build on each other</h2>
            <p className="mt-3 max-w-xl text-muted-foreground">
              Every course lists the skills it needs before you start. Here are three examples of how they connect.
            </p>
          </div>
          <ButtonLink href={signedIn ? "/courses" : "/signup"} variant="secondary">
            Browse all courses
          </ButtonLink>
        </div>

        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {exampleCourses.map((course) => (
            <li key={course.title}>
              <Card className="flex h-full flex-col">
                <Badge className="self-start">{course.level}</Badge>
                <h3 className="mt-4 text-base font-semibold text-foreground">{course.title}</h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{course.description}</p>
                <p className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-sm">
                  {course.requires.length === 0 ? (
                    <>
                      <Unlock className="mt-0.5 text-success" />
                      <span className="text-foreground">No prerequisites</span>
                    </>
                  ) : (
                    <>
                      <Lock className="mt-0.5 text-warning" />
                      <span className="text-muted-foreground">
                        Needs <span className="text-foreground">{course.requires.join(" and ")}</span>
                      </span>
                    </>
                  )}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
