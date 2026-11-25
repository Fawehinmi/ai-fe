import { ButtonLink, Card, PathStep, PathSteps, Progress } from "@/components/ui";
import { hero, heroPath } from "@/content/landing";
import { siteConfig } from "@/lib/site-config";

export default function Hero({ signedIn, homeHref }: { signedIn: boolean; homeHref: string }) {
  return (
    <section className="border-b border-border">
      <div className="page-width grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:py-24">
        <div>
          <h1 className="max-w-xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{hero.title}</h1>
          <p className="mt-5 max-w-lg text-base text-muted-foreground sm:text-lg">{hero.description}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            {signedIn ? (
              <ButtonLink href={homeHref} size="lg">
                {homeHref === "/admin" ? "Open admin" : "Go to your dashboard"}
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/signup" size="lg">
                  Create free account
                </ButtonLink>
                <ButtonLink href="/signin" size="lg" variant="secondary">
                  Sign in
                </ButtonLink>
              </>
            )}
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            Free to join. {siteConfig.learnerCount} learners and counting.
          </p>
        </div>

        {/* The skill path: the signature visual of the product */}
        <figure aria-label={`Example learning path to ${heroPath.goal}`} className="w-full lg:max-w-md lg:justify-self-end">
          <Card padding="lg">
            <p className="text-lg font-semibold text-foreground">{heroPath.title}</p>
            <PathSteps className="mt-6">
              {heroPath.steps.map((step) => (
                <PathStep key={step.title} status={step.status}>
                  <p className="text-sm font-medium leading-6 text-foreground">{step.title}</p>
                  <p className="text-sm text-muted-foreground">{step.detail}</p>
                  {step.progress !== undefined && <Progress value={step.progress} label={`${step.title} progress`} className="mt-2.5 max-w-48" />}
                </PathStep>
              ))}
            </PathSteps>
          </Card>
        </figure>
      </div>
    </section>
  );
}
