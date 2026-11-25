import type { Metadata } from "next";
import Link from "next/link";
import { CohortList } from "@/components/site/CohortList";
import { SiteHeading } from "@/components/site/SiteChrome";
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
    <>
      <SiteHeading title="Programmes" intro="Several courses that build on each other, from the basics to real projects. Learn self-paced, or join a cohort for live classes and instructor marking." />
      {programmes.length === 0 ? (
        <p className="text-muted-foreground">New programmes are being prepared. Check back soon.</p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {programmes.map((programme) => (
            <li key={programme.slug}>
              <Link href={`/programmes/${programme.slug}`} className="group block py-6">
                <span className="block text-xl font-semibold text-foreground group-hover:text-primary">{programme.title}</span>
                {programme.summary && <span className="mt-1 block max-w-3xl text-muted-foreground">{programme.summary}</span>}
                <span className="mt-2 block text-sm text-muted-foreground">
                  {[
                    programme.duration,
                    programme.levels ? `${programme.levels} level${programme.levels === 1 ? "" : "s"}` : "",
                    programme.learningModes.map((mode) => MODES[mode] ?? mode).join(" or "),
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {home && home.cohorts.length > 0 && (
        <section aria-labelledby="open" className="mt-14">
          <h2 id="open" className="mb-4 text-xl font-semibold text-foreground">
            Cohorts open for applications
          </h2>
          <CohortList cohorts={home.cohorts} />
        </section>
      )}
    </>
  );
}
