import Link from "next/link";

export default function CTABanner({ signedIn, homeHref }: { signedIn: boolean; homeHref: string }) {
  const label = signedIn ? (homeHref === "/admin" ? "Open admin" : "Go to your dashboard") : "Create free account";

  return (
    <section className="bg-primary text-primary-foreground">
      <div className="page-width flex flex-col items-start gap-8 py-14 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <h2 className="text-2xl font-semibold tracking-tight">See which courses you can start today</h2>
          <p className="mt-3 opacity-90">
            Create a free account, take the skill check, and the courses that match what you know unlock straight away.
          </p>
        </div>
        <Link
          href={signedIn ? homeHref : "/signup"}
          className="inline-flex h-12 shrink-0 items-center rounded-md bg-primary-foreground px-6 text-base font-semibold text-primary transition-opacity hover:opacity-90 focus-visible:outline-primary-foreground"
        >
          {label}
        </Link>
      </div>
    </section>
  );
}
