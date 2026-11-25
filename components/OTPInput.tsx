"use client";

import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";

interface OTPInputProps {
  length?: number;
  onSubmit: (code: string) => void;
  isVerifying: boolean;
  hasError?: boolean;
}

/**
 * Six boxes for the email code. Submits automatically when full.
 * Supports paste and phone autofill. Give it a new `key` to clear it.
 */
export default function OTPInput({ length = 6, onSubmit, isVerifying, hasError = false }: OTPInputProps) {
  const [digits, setDigits] = useState<string[]>(() => Array(length).fill(""));
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  function focusAt(index: number) {
    inputs.current[Math.max(0, Math.min(length - 1, index))]?.focus();
  }

  function commit(next: string[]) {
    setDigits(next);
    if (!isVerifying && next.every(Boolean)) onSubmit(next.join(""));
  }

  function fillFrom(start: number, numbers: string) {
    const next = [...digits];
    for (let i = 0; i < numbers.length && start + i < length; i++) next[start + i] = numbers[i];
    commit(next);
    focusAt(Math.min(start + numbers.length, length - 1));
  }

  function handleChange(value: string, index: number) {
    let numbers = value.replace(/\D/g, "");
    if (!numbers) return;
    // Typing after an existing digit: keep only the new one.
    if (numbers.length === 2 && digits[index] && numbers[0] === digits[index]) numbers = numbers[1];
    if (numbers.length > 1) {
      fillFrom(index, numbers);
      return;
    }
    const next = [...digits];
    next[index] = numbers;
    commit(next);
    if (index < length - 1) focusAt(index + 1);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
        setDigits(next);
      } else if (index > 0) {
        next[index - 1] = "";
        setDigits(next);
        focusAt(index - 1);
      }
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusAt(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusAt(index + 1);
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const numbers = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (numbers) fillFrom(0, numbers);
  }

  return (
    <div className={cn("flex flex-col gap-3", hasError && "animate-shake")}>
      <div role="group" aria-label="Verification code" className="flex justify-between gap-2">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              inputs.current[index] = element;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            value={digit}
            disabled={isVerifying}
            aria-label={`Digit ${index + 1} of ${length}`}
            aria-invalid={hasError || undefined}
            onChange={(event) => handleChange(event.target.value, index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onPaste={handlePaste}
            onFocus={(event) => event.target.select()}
            className={cn(
              "h-14 w-full min-w-0 rounded-md border bg-surface text-center text-xl font-semibold tabular-nums text-foreground caret-primary transition-colors focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/20 disabled:opacity-60",
              hasError ? "border-danger" : digit ? "border-border-strong" : "border-border"
            )}
          />
        ))}
      </div>
      <div className="min-h-5 text-sm" aria-live="polite">
        {isVerifying ? (
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <Spinner />
            Checking your code
          </span>
        ) : hasError ? (
          <span className="text-danger">That code didn&apos;t match. Check your email and enter it again.</span>
        ) : null}
      </div>
    </div>
  );
}
