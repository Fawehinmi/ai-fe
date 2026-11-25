import Link from "next/link";
import type { Metadata } from "next";
import { Badge, Card, EmptyState } from "@/components/ui";
import { LEARNING_MODE_LABELS, type LearningMode } from "@/lib/api/cohorts";
import { CERTIFICATE_TYPE_LABELS, type CertificateType } from "@/lib/api/programmes";
import { getPublicProgrammes } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Programmes",
  description: "Structured AI programmes. Learn on your own schedule, or join a cohort and learn with others.",
};

export default async function ProgrammesPage() {
  const programmes = await getPublicProgrammes();

  return (
    <div className="page-width py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Programmes</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Each programme takes you through a set of courses in order, from the basics to real projects. Learn on your own schedule, or
          join a cohort to learn with classmates, live classes and instructor feedback.
        </p>
      </div>

      {programmes === null ? (
        <Card className="mt-10">
          <EmptyState title="Programmes couldn't be loaded" description="Refresh the page in a moment." />
        </Card>
      ) : programmes.length === 0 ? (
        <Card className="mt-10">
          <EmptyState title="No programmes yet" description="New programmes are on the way. Check back soon." />
        </Card>
      ) : (
        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {programmes.map((programme) => (
            <li key={programme._id}>
              <Link
                href={`/programmes/${programme.slug}`}
                className="group flex h-full flex-col rounded-lg border border-border bg-surface p-6 transition-colors hover:border-border-strong"
              >
                <div className="flex flex-wrap gap-2">
                  {programme.duration && <Badge>{programme.duration}</Badge>}
                  {programme.learningModes.map((mode) => (
                    <Badge key={mode}>{LEARNING_MODE_LABELS[mode as LearningMode] ?? mode}</Badge>
                  ))}
                </div>
                <h2 className="mt-4 text-xl font-semibold text-foreground group-hover:text-primary">{programme.title}</h2>
                {programme.summary && <p className="mt-2 flex-1 text-muted-foreground">{programme.summary}</p>}
                <p className="mt-5 text-sm text-muted-foreground">
                  {CERTIFICATE_TYPE_LABELS[programme.certificateType as CertificateType] ?? "Certificate"}
                  {programme.levelCount ? `, ${programme.levelCount} level${programme.levelCount === 1 ? "" : "s"}` : ""}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
