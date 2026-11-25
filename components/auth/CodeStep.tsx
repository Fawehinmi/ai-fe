"use client";

import { useEffect, useState } from "react";
import OTPInput from "@/components/OTPInput";
import { Spinner } from "@/components/ui";
import { CheckCircle, ChevronLeft } from "@/components/ui/icons";

const RESEND_SECONDS = 60;

interface CodeStepProps {
  email: string;
  title: string;
  verifying: boolean;
  hasError: boolean;
  /** Increase after a wrong code to clear the boxes */
  attempt: number;
  onSubmit: (code: string) => void;
  onBack: () => void;
  /** Return true when a new code was sent */
  onResend: () => Promise<boolean>;
}

export function CodeStep({ email, title, verifying, hasError, attempt, onSubmit, onBack, onResend }: CodeStepProps) {
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  async function resend() {
    setResending(true);
    const sent = await onResend();
    setResending(false);
    if (sent) setSecondsLeft(RESEND_SECONDS);
  }

  return (
    <div className="animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        disabled={verifying}
        className="-ml-1 mb-6 inline-flex items-center gap-1 rounded-md px-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
      >
        <ChevronLeft />
        Use a different email
      </button>

      <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Enter the 6-digit code we sent to <span className="font-medium text-foreground">{email}</span>.
      </p>

      <div className="mt-8">
        <OTPInput key={attempt} onSubmit={onSubmit} isVerifying={verifying} hasError={hasError} />
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        {secondsLeft > 0 ? (
          <>Didn&apos;t get it? You can request a new code in {secondsLeft}s.</>
        ) : (
          <>
            Didn&apos;t get it?{" "}
            <button type="button" onClick={resend} disabled={resending} className="font-medium text-primary hover:underline disabled:opacity-50">
              {resending ? "Sending" : "Send a new code"}
            </button>
          </>
        )}
      </p>
    </div>
  );
}

export function AuthDone({ title, message }: { title: string; message: string }) {
  return (
    <div role="status" className="flex animate-fade-in flex-col items-start">
      <span className="grid size-12 place-items-center rounded-full bg-success-soft text-success">
        <CheckCircle className="size-6" />
      </span>
      <h1 className="mt-5 text-xl font-semibold tracking-tight text-foreground">{title}</h1>
      <p className="mt-1.5 flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner />
        {message}
      </p>
    </div>
  );
}
