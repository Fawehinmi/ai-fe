import type { Metadata } from "next";
import Link from "next/link";
import { SitePage, SiteSection } from "@/components/site/SiteChrome";
import { AdmissionSteps } from "@/components/site/AdmissionSteps";
import { CohortList } from "@/components/site/CohortList";
import { getCohorts } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Admissions | AI-BBI",
  description: "How applying works: free application, placement test, a 14-day offer, and fees in up to three parts.",
};

const textLink = "text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground";

const FACTS = [
  {
    title: "Fees and instalments",
    body: "Cohort fees can be paid in full or in up to three parts. The first part confirms your place. Each later part has its own due date, and we remind you three days before.",
  },
  {
    title: "If a payment is late",
    body: "You have 14 days after a due date. After that, programme courses pause until the payment is made. Nothing you have done is lost.",
  },
  {
    title: "Offers",
    body: "An offer holds your place for 14 days. If the first part isn't paid by then, the place goes to someone on the waiting list. You can apply again for a later cohort.",
  },
  {
    title: "Moving from self-paced to a cohort",
    body: "Started self-paced and want live classes and instructor marking? Apply for a cohort. What you already paid counts towards the cohort fee.",
  },
];

export default async function AdmissionsPage() {
  const cohorts = (await getCohorts()) ?? [];
  return (
    <SitePage title="Admissions" intro="Cohorts learn together, week by week, with live classes and instructors who mark your work. Here is how joining one works.">
      <SiteSection id="steps" title="From application to first class" intro="Applying is free, and you pay only after you're offered a place.">
        <AdmissionSteps detailed />
      </SiteSection>

      <section aria-labelledby="open-cohorts">
        <h2 id="open-cohorts" className="mb-6 text-xl font-semibold text-foreground">
          Cohorts open for applications
        </h2>
        {cohorts.length ? (
          <CohortList cohorts={cohorts} />
        ) : (
          <p className="text-muted-foreground">
            No cohort is taking applications right now.{" "}
            <Link href="/contact" className={textLink}>
              Ask to be told when the next one opens
            </Link>
            , or start self-paced today.
          </p>
        )}
      </section>

      <SiteSection
        id="good-to-know"
        title="Good to know"
        intro={
          <>
            More answers on the{" "}
            <Link href="/faq" className={textLink}>
              questions page
            </Link>
            .
          </>
        }
      >
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {FACTS.map((fact) => (
            <div key={fact.title}>
              <dt className="font-medium text-foreground">{fact.title}</dt>
              <dd className="mt-1 text-muted-foreground">{fact.body}</dd>
            </div>
          ))}
        </dl>
      </SiteSection>
    </SitePage>
  );
}
