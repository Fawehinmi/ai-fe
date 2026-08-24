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
    const numericVal = val.replace(/[^0-9]/g, "");
    if (!numericVal) return;

    const singleChar = numericVal.substring(numericVal.length - 1);
    const newOtp = [...otp];
    newOtp[idx] = singleChar;
    setOtp(newOtp);

    if (idx < length - 1) {
      const nextInput = inputRefs.current[idx + 1];
      if (nextInput) {
        nextInput.focus();
        setActiveIdx(idx + 1);
      }
    } else {
      const finalOtpCode = newOtp.join("");
      if (finalOtpCode.length === length) {
        onSubmit(finalOtpCode);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const newOtp = [...otp];
      if (otp[idx] !== "") {
        newOtp[idx] = "";
        setOtp(newOtp);
      } else if (idx > 0) {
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

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    const numericData = pastedData.replace(/[^0-9]/g, "").substring(0, length);
    if (!numericData) return;

    const newOtp = [...otp];
    for (let i = 0; i < length; i++) {
      if (i < numericData.length) {
        newOtp[i] = numericData[i];
      }
    }
    setOtp(newOtp);

    const focusIdx = Math.min(numericData.length, length - 1);
    inputRefs.current[focusIdx]?.focus();
    setActiveIdx(focusIdx);

    if (numericData.length === length) {
      onSubmit(numericData);
    }
  };

  return (
    <div className={`flex flex-col items-center gap-4 ${hasError ? "animate-shake" : ""}`}>
      <div className="flex gap-2 sm:gap-3 justify-center w-full">
        {otp.map((digit, idx) => {
          const isActive = idx === activeIdx;
          const hasValue = digit !== "";

          let borderColor = "rgba(255,255,255,0.12)";
          let bgColor = "rgba(255,255,255,0.05)";
          let boxShadow = "none";

          if (hasError) {
            borderColor = "#ef4444";
            bgColor = "rgba(239,68,68,0.08)";
          } else if (isActive) {
            borderColor = "#155EEF";
            bgColor = "rgba(21,94,239,0.08)";
            boxShadow = "0 0 0 3px rgba(21,94,239,0.18)";
          } else if (hasValue) {
            borderColor = "rgba(21,94,239,0.50)";
            bgColor = "rgba(21,94,239,0.06)";
          }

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
              style={{
                width: "52px",
                height: "60px",
                textAlign: "center",
                fontSize: "1.5rem",
                fontWeight: 700,
                fontFamily: "'Satoshi', 'Inter', monospace",
                borderRadius: "14px",
                border: `2px solid ${borderColor}`,
                background: bgColor,
                boxShadow,
                color: "#ffffff",
                outline: "none",
                caretColor: "#155EEF",
                transition: "border-color 0.2s, box-shadow 0.2s, background 0.2s",
                transform: isActive ? "scale(1.06)" : "scale(1)",
                opacity: isVerifying ? 0.5 : 1,
                cursor: isVerifying ? "not-allowed" : "text",
              }}
              aria-label={`Digit ${idx + 1} of OTP`}
            />
          );
        })}
      </div>

      {/* Status message */}
      <div className="h-5 flex items-center justify-center">
        {isVerifying ? (
          <span
            className="text-sm font-medium animate-pulse"
            style={{ color: "#155EEF", fontFamily: "'Inter', sans-serif" }}
          >
            Verifying secure credentials...
          </span>
        ) : hasError ? (
          <span
            className="text-sm font-medium"
            style={{ color: "#ef4444", fontFamily: "'Inter', sans-serif" }}
          >
            Incorrect code. Please try again.
          </span>
        ) : null}
      </div>
    </div>
  );
}
