import type { PathLevel } from "@/lib/site-data";

function split(name: string): { step: string; title: string } {
  const [step, ...rest] = name.split(":");
  return rest.length ? { step: step.trim(), title: rest.join(":").trim() } : { step: "", title: name };
}

/** The programme's levels in order, one row each. */
export function LearningPath({ levels, title }: { levels: PathLevel[]; title: string }) {
  if (!levels.length) return null;
  return (
    <section aria-labelledby="path" className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-16">
      <div>
        <h2 id="path" className="text-2xl font-semibold text-foreground sm:text-3xl">
          {title}, level by level
        </h2>
        <p className="mt-3 text-muted-foreground">A short placement test decides where you start, so you never pay to repeat what you already know.</p>
      </div>
      <ol data-stagger className="divide-y divide-border border-y border-border">
        {levels.map((level) => {
          const { step, title: name } = split(level.name);
          return (
            <li key={level._id} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[5rem_minmax(0,1fr)_minmax(0,1.3fr)] sm:items-baseline">
              <span className="text-sm tabular-nums text-muted-foreground">{step}</span>
              <span className="font-medium text-foreground">{name}</span>
              <span className="text-sm text-muted-foreground">{level.courses.join(", ")}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
