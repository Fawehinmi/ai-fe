"use client";

import React, { useRef, useState, useEffect } from "react";

interface OTPInputProps {
  length?: number;
  onSubmit: (otp: string) => void;
  isVerifying: boolean;
  hasError?: boolean;
}

export default function OTPInput({
  length = 6,
  onSubmit,
  isVerifying,
  hasError = false,
}: OTPInputProps) {
  const [otp, setOtp] = useState<string[]>(Array(length).fill(""));
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Auto-focus the first input on mount
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  // Sync refs array size
  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, length);
  }, [length]);

  // Handle value change
  const handleChange = (val: string, idx: number) => {
    // Only accept numeric inputs
    const numericVal = val.replace(/[^0-9]/g, "");
    if (!numericVal) return;

    // Grab the last character in case of double input
    const singleChar = numericVal.substring(numericVal.length - 1);
    const newOtp = [...otp];
    newOtp[idx] = singleChar;
    setOtp(newOtp);

    // Auto-focus next input
    if (idx < length - 1) {
      const nextInput = inputRefs.current[idx + 1];
      if (nextInput) {
        nextInput.focus();
        setActiveIdx(idx + 1);
      }
    } else {
      // Last input filled: check if complete and auto-submit
      const finalOtpCode = newOtp.join("");
      if (finalOtpCode.length === length) {
        onSubmit(finalOtpCode);
      }
    }
  };

  // Handle keydown actions (Backspace, Arrow keys)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      
      const newOtp = [...otp];
      
      if (otp[idx] !== "") {
        // Clear current value
        newOtp[idx] = "";
        setOtp(newOtp);
      } else if (idx > 0) {
        // If current is empty, clear previous and focus it
        newOtp[idx - 1] = "";
        setOtp(newOtp);
        const prevInput = inputRefs.current[idx - 1];
        if (prevInput) {
          prevInput.focus();
          setActiveIdx(idx - 1);
        }
      }
    } else if (e.key === "ArrowLeft" && idx > 0) {
      e.preventDefault();
      inputRefs.current[idx - 1]?.focus();
      setActiveIdx(idx - 1);
    } else if (e.key === "ArrowRight" && idx < length - 1) {
      e.preventDefault();
      inputRefs.current[idx + 1]?.focus();
      setActiveIdx(idx + 1);
    }
  };

  // Handle paste events
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    
    // Filter numeric characters only and slice to OTP length
    const numericData = pastedData.replace(/[^0-9]/g, "").substring(0, length);
    if (!numericData) return;

    const newOtp = [...otp];
    for (let i = 0; i < length; i++) {
      if (i < numericData.length) {
        newOtp[i] = numericData[i];
      }
    }
    setOtp(newOtp);

    // Focus the appropriate input
    const focusIdx = Math.min(numericData.length, length - 1);
    inputRefs.current[focusIdx]?.focus();
    setActiveIdx(focusIdx);

    // If paste filled the whole code, submit it
    if (numericData.length === length) {
      onSubmit(numericData);
    }
  };

  return (
    <div className={`flex flex-col items-center gap-4 ${hasError ? "animate-shake" : ""}`}>
      <div className="flex gap-2.5 sm:gap-3 justify-center w-full max-w-sm">
        {otp.map((digit, idx) => {
          const isActive = idx === activeIdx;
          const hasValue = digit !== "";

          return (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={digit}
              disabled={isVerifying}
              onChange={(e) => handleChange(e.target.value, idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              onPaste={handlePaste}
              onFocus={() => setActiveIdx(idx)}
              className={`w-12 h-14 sm:w-14 sm:h-16 text-center text-xl sm:text-2xl font-bold rounded-2xl transition-all duration-200 outline-none
                ${
                  isActive
                    ? "border-2 border-brand-500 shadow-[0_0_15px_rgba(59,130,246,0.3)] bg-white dark:bg-slate-900 scale-105"
                    : "border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40"
                }
                ${
                  hasValue && !isActive
                    ? "border-brand-300 dark:border-brand-900 bg-brand-50/10 dark:bg-brand-950/10"
                    : ""
                }
                ${
                  hasError
                    ? "border-red-500 dark:border-red-500/80 shadow-[0_0_10px_rgba(239,68,68,0.2)]"
                    : ""
                }
                disabled:opacity-50 disabled:cursor-not-allowed text-slate-800 dark:text-slate-100
              `}
              aria-label={`Digit ${idx + 1} of OTP`}
            />
          );
        })}
      </div>
      
      {/* Active Animation Assist / Prompt */}
      <div className="h-4 flex items-center justify-center">
        {isVerifying ? (
          <span className="text-sm font-medium text-brand-500 dark:text-brand-400 animate-pulse">
            Verifying secure credentials...
          </span>
        ) : hasError ? (
          <span className="text-sm font-medium text-red-500 dark:text-red-400">
            Incorrect OTP. Please check the code and try again.
          </span>
        ) : null}
      </div>
    </div>
  );
}
