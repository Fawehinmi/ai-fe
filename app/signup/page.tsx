"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Suspense, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { requestSignup } from "@/app/actions/auth";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthDone, CodeStep } from "@/components/auth/CodeStep";
import { AuthDivider, SocialButtons } from "@/components/auth/SocialButtons";
import { Alert, Button, Field, Input, Spinner, useErrorDialog } from "@/components/ui";
import { Mail, Share, UserIcon } from "@/components/ui/icons";
import { siteConfig } from "@/lib/site-config";

type Step = "details" | "code" | "done";

export default function SignUpPage() {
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
      <SignUpContent />
    </Suspense>
  );
}

function splitName(fullName: string) {
  const [firstName = "", ...rest] = fullName.trim().split(/\s+/);
  return { firstName, lastName: rest.join(" ") };
}

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const showError = useErrorDialog();

  const [referralFromLink] = useState(() => searchParams.get("ref")?.toUpperCase() ?? "");
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [referralCode, setReferralCode] = useState(referralFromLink);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [codeError, setCodeError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const { termsUrl, privacyUrl } = siteConfig.legal;

  async function sendCode() {
    const { firstName, lastName } = splitName(name);
    const result = await requestSignup(email.trim(), firstName, lastName, referralCode.trim() || undefined);
    if (!result.ok) {
      showError({
        title: "Your account wasn't created",
        message: result.message || "Check your details and try again.",
      });
    }
    return result.ok;
  }

  async function handleDetailsSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSending(true);
    const sent = await sendCode();
    setSending(false);
    if (sent) {
      setEmail(email.trim());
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
    router.replace("/onboarding");
  }

  async function handleResend() {
    const sent = await sendCode();
    if (sent) toast.success("New code sent");
    return sent;
  }

  const firstName = splitName(name).firstName;

  return (
    <AuthShell>
      {step === "details" && (
        <div className="animate-fade-in">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Create your account</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Free to join. We&apos;ll email you a code to confirm it&apos;s you.</p>

          {referralFromLink && (
            <Alert tone="success" className="mt-6">
              Referral code <span className="font-semibold text-foreground">{referralFromLink}</span> will be applied.
            </Alert>
          )}

          <div className="mt-8">
            <SocialButtons redirectTo="/welcome" disabled={sending} />
          </div>

          <AuthDivider />

          <form onSubmit={handleDetailsSubmit} className="space-y-4">
            <Field label="Full name" htmlFor="name">
              <Input
                id="name"
                autoComplete="name"
                required
                size="lg"
                icon={<UserIcon className="size-[18px]" />}
                placeholder="Ada Okafor"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={sending}
              />
            </Field>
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
            <Field label="Referral code" htmlFor="referral" optional>
              <Input
                id="referral"
                size="lg"
                icon={<Share className="size-[18px]" />}
                placeholder="A3F9C1B2"
                maxLength={12}
                value={referralCode}
                onChange={(event) => setReferralCode(event.target.value.toUpperCase())}
                disabled={sending}
                className="font-mono tracking-widest"
              />
            </Field>
            <Button type="submit" size="lg" fullWidth loading={sending} disabled={!name.trim() || !email.trim()}>
              Create account
            </Button>
          </form>

          {(termsUrl || privacyUrl) && (
            <p className="mt-4 text-xs text-muted-foreground">
              By creating an account you agree to the{" "}
              {termsUrl && (
                <Link href={termsUrl} className="underline underline-offset-2 hover:text-foreground">
                  Terms
                </Link>
              )}
              {termsUrl && privacyUrl && " and "}
              {privacyUrl && (
                <Link href={privacyUrl} className="underline underline-offset-2 hover:text-foreground">
                  Privacy Policy
                </Link>
              )}
              .
            </p>
          )}

          <p className="mt-8 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/signin" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      )}

      {step === "code" && (
        <CodeStep
          email={email}
          title="Confirm your email"
          verifying={verifying}
          hasError={codeError}
          attempt={attempt}
          onSubmit={handleCode}
          onBack={() => setStep("details")}
          onResend={handleResend}
        />
      )}

      {step === "done" && (
        <AuthDone title={firstName ? `Welcome, ${firstName}` : "Your account is ready"} message="Setting up your skill check" />
      )}
    </AuthShell>
  );
}
