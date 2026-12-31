import type { Metadata } from "next";
import { CohortList } from "@/components/site/CohortList";
import { SitePage } from "@/components/site/SiteChrome";
import { List, RowLink } from "@/components/ui";
import { getHome } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Programmes | AI-BBI",
  description: "Structured AI programmes, self-paced or in a cohort with live classes, priced in naira and payable in parts.",
};

const MODES: Record<string, string> = { online: "online", hybrid: "hybrid", physical: "in person" };

export default async function ProgrammesPage() {
  const home = await getHome();
  const programmes = home?.programmes ?? [];
  return (
    <SitePage title="Programmes" intro="Several courses that build on each other, from the basics to real projects. Learn self-paced, or join a cohort for live classes and instructor marking.">
      {programmes.length === 0 ? (
        <p className="text-muted-foreground">New programmes are being prepared. Check back soon.</p>
      ) : (
        <List>
          {programmes.map((programme) => {
            const facts = [
              { label: "Length", value: programme.duration },
              { label: "Levels", value: programme.levels ? String(programme.levels) : "" },
              { label: "Classes", value: programme.learningModes.map((mode) => MODES[mode] ?? mode).join(" or ") },
            ].filter((fact) => fact.value);
            return (
              <li key={programme.slug}>
                <RowLink href={`/programmes/${programme.slug}`} className="flex-col sm:px-6 sm:py-6 lg:flex-row lg:gap-12">
                  <span className="w-full min-w-0">
                    <span className="block text-xl font-medium text-foreground">{programme.title}</span>
                    {programme.summary && <span className="mt-1 block max-w-2xl text-muted-foreground">{programme.summary}</span>}
                  </span>
                  <span className="flex w-full shrink-0 flex-wrap gap-x-8 gap-y-2 text-sm lg:w-auto lg:flex-nowrap">
                    {facts.map((fact) => (
                      <span key={fact.label} className={fact.label === "Levels" ? "lg:w-14" : fact.label === "Classes" ? "lg:w-36" : "lg:w-24"}>
                        <span className="block text-muted-foreground">{fact.label}</span>
                        <span className="mt-0.5 block text-foreground first-letter:uppercase">{fact.value}</span>
                      </span>
                    ))}
                  </span>
                </RowLink>
              </li>
            );
          })}
        </List>
      )}
      {home && home.cohorts.length > 0 && (
        <section aria-labelledby="open">
          <h2 id="open" className="mb-6 text-xl font-semibold text-foreground">
            Cohorts open for applications
          </h2>
          <CohortList cohorts={home.cohorts} />
        </section>
      )}
    </SitePage>
  );
}
