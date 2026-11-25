import type { PathLevel } from "@/lib/site-data";

function split(name: string): { step: string; title: string } {
  const [step, ...rest] = name.split(":");
  return rest.length ? { step: step.trim(), title: rest.join(":").trim() } : { step: "", title: name };
}

/** The programme's levels as one connected path. The line draws itself once; skipped when motion is reduced. */
export function LearningPath({ levels }: { levels: PathLevel[] }) {
  if (!levels.length) return null;
  return (
    <figure aria-label="The learning path" className="mt-14">
      <style>{`
        @keyframes aibbi-draw-x { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes aibbi-draw-y { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        @keyframes aibbi-node { from { opacity: 0; } to { opacity: 1; } }
        .aibbi-line-x { transform-origin: left; animation: aibbi-draw-x 1.1s cubic-bezier(.2,.7,.2,1) both; }
        .aibbi-line-y { transform-origin: top; animation: aibbi-draw-y 1.1s cubic-bezier(.2,.7,.2,1) both; }
        .aibbi-node { animation: aibbi-node .3s ease-out both; }
        @media (prefers-reduced-motion: reduce) { .aibbi-line-x, .aibbi-line-y, .aibbi-node { animation: none; } }
      `}</style>

      <ol className="relative grid gap-8 lg:grid-cols-[repeat(var(--levels),minmax(0,1fr))] lg:gap-6" style={{ ["--levels" as string]: levels.length }}>
        <span aria-hidden="true" className="aibbi-line-y absolute bottom-6 left-[7px] top-2 w-0.5 bg-primary lg:hidden" />
        <span aria-hidden="true" className="aibbi-line-x absolute left-2 right-[12%] top-[7px] hidden h-0.5 bg-primary lg:block" />
        {levels.map((level, index) => {
          const { step, title } = split(level.name);
          return (
            <li key={level._id} className="relative pl-8 lg:pl-0 lg:pt-8">
              <span
                aria-hidden="true"
                className="aibbi-node absolute left-0 top-0.5 size-4 rounded-full border-2 border-primary bg-surface lg:top-0"
                style={{ animationDelay: `${0.25 + index * 0.3}s` }}
              />
              {step && <p className="text-sm text-muted-foreground">{step}</p>}
              <p className="text-lg font-semibold text-foreground">{title}</p>
              {level.courses.length > 0 && (
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {level.courses.map((course) => (
                    <li key={course}>{course}</li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
      <figcaption className="mt-8 max-w-xl border-l-2 border-primary pl-4 text-sm text-muted-foreground">
        A short placement test decides where you start, so you never pay to repeat what you already know.
      </figcaption>
    </figure>
  );
}
