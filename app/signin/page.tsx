"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { Suspense, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { requestOtp } from "@/app/actions/auth";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthDone, CodeStep } from "@/components/auth/CodeStep";
import { AuthDivider, SocialButtons } from "@/components/auth/SocialButtons";
import { Alert, Button, Field, Input, Spinner, useErrorDialog } from "@/components/ui";
import { Mail } from "@/components/ui/icons";
import { homePathFor, safeCallbackUrl } from "@/lib/routes";
import { siteConfig } from "@/lib/site-config";

type Step = "email" | "code" | "done";

/** Messages for errors Auth.js sends back to this page as ?error=... */
function describeAuthError(code: string | null): string | null {
  if (!code) return null;
  if (code === "AccessDenied") return "Google or GitHub sign-in didn't work. Try again, or use your email instead.";
  if (code === "OAuthAccountNotLinked") return "This email is already linked to a different sign-in method. Use the method you used before.";
  return "Sign-in didn't work. Try again, or use your email instead.";
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <AuthShell>
          <div className="flex justify-center py-10">
            <Spinner className="size-6 text-primary" />
          </div>
        </AuthShell>
      }
    >
      <SignInContent />
    </Suspense>
  );
}

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));
  const authError = describeAuthError(searchParams.get("error"));
  const sessionExpired = searchParams.get("expired") === "1";
  const showError = useErrorDialog();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [codeError, setCodeError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  async function sendCode(address: string) {
    const result = await requestOtp(address);
    if (!result.ok) {
      showError({
        title: "Your code wasn't sent",
        message: result.message || "Check the email address and try again.",
      });
    }
    return result.ok;
  }

  async function handleEmailSubmit(event: FormEvent) {
    event.preventDefault();
    const address = email.trim();
    if (!address) return;
    setSending(true);
    const sent = await sendCode(address);
    setSending(false);
    if (sent) {
      setEmail(address);
      setCodeError(false);
      setStep("code");
    }
  }

  async function handleCode(code: string) {
    setVerifying(true);
    setCodeError(false);
    const result = await signIn("credentials", { email, otp: code, redirect: false });
    if (!result || result.error) {
      setVerifying(false);
      setCodeError(true);
      setAttempt((value) => value + 1);
      return;
    }
    setStep("done");
    const session = await getSession();
    router.replace(callbackUrl ?? homePathFor(session));
  }

  async function handleResend() {
    const sent = await sendCode(email);
    if (sent) toast.success("New code sent");
    return sent;
  }

  return (
    <AuthShell>
      {step === "email" && (
        <div className="animate-fade-in">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Sign in</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Pick up where you left off.</p>

          {sessionExpired && !authError && (
            <Alert tone="info" className="mt-6">
              Your session ended. Sign in again to continue.
            </Alert>
          )}
          {authError && (
            <Alert tone="danger" className="mt-6">
              {authError}
            </Alert>
          )}

          <div className="mt-8">
            <SocialButtons redirectTo={callbackUrl ?? "/welcome"} disabled={sending} />
          </div>

          <AuthDivider />

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <Field label="Email" htmlFor="email">
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                size="lg"
                icon={<Mail className="size-[18px]" />}
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={sending}
              />
            </Field>
            <Button type="submit" size="lg" fullWidth loading={sending} disabled={!email.trim()}>
              Email me a sign-in code
            </Button>
          </form>

          <p className="mt-8 text-sm text-muted-foreground">
            New to {siteConfig.name}?{" "}
            <Link href="/signup" className="font-medium text-primary hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      )}

      {step === "code" && (
        <CodeStep
          email={email}
          title="Check your email"
          verifying={verifying}
          hasError={codeError}
          attempt={attempt}
          onSubmit={handleCode}
          onBack={() => setStep("email")}
          onResend={handleResend}
        />
      )}

      {step === "done" && <AuthDone title="You're signed in" message="Taking you to your account" />}
    </AuthShell>
  );
}
