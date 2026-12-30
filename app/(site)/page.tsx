import type { ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink, buttonClasses } from "@/components/ui";
import { AdmissionSteps } from "@/components/site/AdmissionSteps";
import { CohortList } from "@/components/site/CohortList";
import { DashboardRecording } from "@/components/site/DashboardRecording";
import { FirstModel } from "@/components/site/FirstModel";
import { LandingMotion } from "@/components/site/LandingMotion";
import { LearningPath } from "@/components/site/LearningPath";
import { getHome, getSite, naira, whatsappLink, type HomeData } from "@/lib/site-data";
import groupPhoto from "@/public/images/home/group-at-laptop.webp";
import lagosPhoto from "@/public/images/home/lagos.webp";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const name = site?.institute.instituteName || "AI-BBI";
  const description = site?.content.hero.intro || "Practical AI education in Lagos and online.";
  return {
    title: `${name}: learn AI from the ground up`,
    description,
    openGraph: { title: `${name}: learn AI from the ground up`, description, type: "website" },
  };
}

function Comparison({ home }: { home: HomeData }) {
  const { prices, featured } = home;
  const columns = [
    prices.shortCourseFrom !== null || home.shortCourses.length
      ? {
          key: "course",
          title: "One course",
          price: prices.shortCourseFrom !== null ? `From ${naira(prices.shortCourseFrom)}` : "Free courses available",
          pace: "Your own",
          classes: "No",
          marking: "Automatic quizzes",
          certificate: "Course certificate",
          bestFor: "Learning one specific skill",
        }
      : null,
    prices.selfPaced !== null
      ? {
          key: "self",
          title: "Self-paced programme",
          price: `${naira(prices.selfPaced)} for ${featured?.accessMonths ?? 12} months`,
          pace: "Your own",
          classes: "No",
          marking: "Classmates review your projects",
          certificate: "Programme certificate",
          bestFor: "Learning around a busy job",
        }
      : null,
    prices.cohort
      ? {
          key: "cohort",
          title: "Cohort programme",
          price: prices.cohort.instalmentCount > 1 ? `${naira(prices.cohort.price)}, in up to ${prices.cohort.instalmentCount} parts` : naira(prices.cohort.price),
          pace: "Week by week, together",
          classes: "Yes, weekly",
          marking: "Your instructors",
          certificate: "Programme certificate",
          bestFor: "Structure, support and a group to learn with",
        }
      : null,
  ].filter(Boolean) as { key: string; title: string; price: string; pace: string; classes: string; marking: string; certificate: string; bestFor: string }[];

  if (columns.length < 2) return null;
  const rows: { label: string; field: keyof (typeof columns)[number] }[] = [
    { label: "Price", field: "price" },
    { label: "Pace", field: "pace" },
    { label: "Live classes", field: "classes" },
    { label: "Work marked by", field: "marking" },
    { label: "Certificate", field: "certificate" },
    { label: "Best for", field: "bestFor" },
  ];

  return (
    <section aria-labelledby="ways" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h2 id="ways" className="text-2xl font-semibold text-foreground sm:text-3xl">
        {columns.length === 3 ? "Three" : "Two"} ways to learn
      </h2>
      <p className="mt-2 max-w-2xl text-muted-foreground">Pick the one that fits your time and budget. You can move from self-paced to a cohort later, and what you paid counts.</p>
      <div data-reveal className="mt-8 hidden overflow-hidden rounded-xl border border-border bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className="w-40 px-5 py-4 font-medium text-muted-foreground">
                <span className="sr-only">Compare</span>
              </th>
              {columns.map((column) => (
                <th key={column.key} scope="col" className="px-5 py-4 text-base font-medium text-foreground">
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="px-5 py-3.5 font-normal text-muted-foreground">
                  {row.label}
                </th>
                {columns.map((column) => (
                  <td key={column.key} className={`px-5 py-3.5 ${row.field === "price" ? "font-medium tabular-nums text-foreground" : "text-foreground"}`}>
                    {column[row.field]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-8 space-y-4 md:hidden">
        {columns.map((column) => (
          <div key={column.key} className="rounded-xl border border-border bg-surface p-5">
            <h3 className="font-medium text-foreground">{column.title}</h3>
            <dl className="mt-3 divide-y divide-border text-sm">
              {rows.map((row) => (
                <div key={row.label} className="flex justify-between gap-6 py-2.5">
                  <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
                  <dd className="text-right text-foreground">{column[row.field]}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}

/** No full stop, and no line that ends on a small joining word. */
function headline(text: string): ReactNode[] {
  return text
    .replace(/\.$/, "")
    .split(/(\b(?:to|of|in|and|for|with) \S+)/)
    .map((part, index) =>
      index % 2 ? (
        <span key={index} className="whitespace-nowrap">
          {part}
        </span>
      ) : (
        part
      )
    );
}

export default async function HomePage() {
  const [home, site] = await Promise.all([getHome(), getSite()]);
  const hero = site?.content.hero;
  const featured = home?.featured ?? null;
  const freeCourse = home?.shortCourses.find((course) => course.price === 0) ?? null;
  const whatsapp = whatsappLink(site?.institute.whatsapp);

  return (
    <LandingMotion>
      <section className="overflow-hidden border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 lg:pb-12 lg:pt-12">
          <h1 data-hero="title" className="text-wrap text-[2rem] font-medium leading-[1.2] tracking-[-0.01em] text-foreground sm:text-[2.75rem] lg:text-balance lg:tracking-[-0.02em] xl:text-[3.5rem] xl:leading-16">
            {headline(hero?.headline || "Learn AI from the ground up")}
          </h1>
          <div className="mt-4 flex flex-col gap-6 lg:mt-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            {hero?.intro && (
              <p data-hero="text" className="max-w-xl text-pretty leading-[1.625rem] text-muted-foreground sm:text-lg sm:leading-7">
                {hero.intro}
              </p>
            )}
            <div data-hero="text" className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3">
              {featured && (
                <ButtonLink href={`/programmes/${featured.slug}`} size="lg">
                  See the programme
                </ButtonLink>
              )}
              <Link
                href={freeCourse ? `/short-courses/${freeCourse._id}` : "/short-courses"}
                className={
                  featured
                    ? "rounded-sm py-2 font-medium text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground"
                    : buttonClasses({ size: "lg" })
                }
              >
                {freeCourse ? "Start a free course" : "Browse short courses"}
              </Link>
            </div>
          </div>
          <div data-hero="recording" className="mt-8 lg:mt-10">
            <DashboardRecording />
          </div>
        </div>
      </section>

      {featured?.path && <LearningPath levels={featured.path} title={featured.title} />}

      <section aria-labelledby="model" className="border-y border-border">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-16 lg:py-24">
          <div data-reveal>
            <h2 id="model" className="text-2xl font-semibold text-foreground sm:text-3xl">
              Teach a model something now
            </h2>
            <p className="mt-3 text-muted-foreground">This one guesses the rent of a flat from its size. Click anywhere on the paper to add a flat and watch it change its mind.</p>
          </div>
          <FirstModel className="h-96 lg:h-[28rem]" />
        </div>
      </section>

      {home && <Comparison home={home} />}

      {home && home.cohorts.length > 0 && (
        <section aria-labelledby="cohorts" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end lg:gap-16">
            <div data-photo className="aspect-[3/2] overflow-hidden rounded-xl lg:aspect-[16/9]">
              <Image src={groupPhoto} alt="Five young people lean over a table around one laptop" placeholder="blur" sizes="(min-width: 1152px) 736px, 100vw" className="size-full object-cover object-[50%_15%]" />
            </div>
            <div data-reveal>
              <h2 id="cohorts" className="text-2xl font-semibold text-foreground sm:text-3xl">
                Next cohorts
              </h2>
              <p className="mt-3 text-muted-foreground">Places are limited, so each cohort can get real attention from its instructors.</p>
            </div>
          </div>
          <div data-reveal className="mt-10">
            <CohortList cohorts={home.cohorts} />
          </div>
        </section>
      )}

      <section aria-labelledby="admission" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="admission" className="text-2xl font-semibold text-foreground sm:text-3xl">
            How joining a cohort works
          </h2>
          <Link href="/admissions" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
            Read the details
          </Link>
        </div>
        <AdmissionSteps />
      </section>

      {home && (home.programmes.length > 0 || home.shortCourses.length > 0) && (
        <section aria-labelledby="start" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 id="start" className="text-2xl font-semibold text-foreground sm:text-3xl">
            Where to start
          </h2>
          <div data-stagger className="mt-8 grid gap-10 lg:grid-cols-2">
            {home.programmes.length > 0 && (
              <div>
                <h3 className="mb-3 text-lg font-medium text-foreground">Programmes</h3>
                <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
                  {home.programmes.map((programme) => (
                    <li key={programme.slug}>
                      <Link href={`/programmes/${programme.slug}`} className="block px-5 py-4 transition-colors hover:bg-muted focus-visible:-outline-offset-2">
                        <span className="block font-medium text-foreground">{programme.title}</span>
                        <span className="mt-0.5 block text-sm text-muted-foreground">{programme.summary}</span>
                        <span className="mt-2 block text-sm text-muted-foreground">
                          {[programme.duration, programme.levels ? `${programme.levels} level${programme.levels === 1 ? "" : "s"}` : ""].filter(Boolean).join(", ")}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {home.shortCourses.length > 0 && (
              <div>
                <h3 className="mb-3 text-lg font-medium text-foreground">Short courses</h3>
                <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
                  {home.shortCourses.map((course) => (
                    <li key={course._id}>
                      <Link href={`/short-courses/${course._id}`} className="flex items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted focus-visible:-outline-offset-2">
                        <span className="min-w-0">
                          <span className="block font-medium text-foreground">{course.title}</span>
                          <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{course.description}</span>
                        </span>
                        <span className="shrink-0 text-sm font-medium tabular-nums text-foreground">{course.price ? naira(course.price) : "Free"}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/short-courses" className="mt-3 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">
                  All short courses
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Not sure where to start?</h2>
            <p className="mt-1 text-muted-foreground">Tell us what you want to do with AI and we&apos;ll point you to the right course.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {whatsapp && (
              <ButtonLink href={whatsapp} variant="secondary" target="_blank" rel="noreferrer">
                Chat on WhatsApp
              </ButtonLink>
            )}
            <ButtonLink href="/contact" variant="secondary">
              Send a message
            </ButtonLink>
          </div>
        </div>
        <div data-photo className="h-72 overflow-hidden lg:h-[30rem]">
          <Image src={lagosPhoto} alt="Lagos from the air, with the lagoon and a bridge behind the towers" placeholder="blur" sizes="(min-width: 1024px) 100vw, 160vw" className="size-full object-cover" />
        </div>
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm text-muted-foreground sm:px-6">Photos from Pexels. The people in them are models, not our learners.</p>
      </section>
    </LandingMotion>
  );
}
