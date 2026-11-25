import { features } from "@/content/landing";

export default function Features() {
  return (
    <section id="features" className="scroll-mt-20">
      <div className="page-width grid gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Built around what you can do</h2>
          <p className="mt-3 max-w-sm text-muted-foreground">
            Courses, lessons and quizzes all connect to the skills they teach, so your progress always means something.
          </p>
        </div>

        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="border-t border-border pt-5">
              <dt className="flex items-center gap-2.5 text-base font-semibold text-foreground">
                <Icon className="size-5 text-primary" />
                {title}
              </dt>
              <dd className="mt-2 text-sm text-muted-foreground">{description}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
