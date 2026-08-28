"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { signIn, getSession } from "next-auth/react";
import { requestOtp } from "@/app/actions/auth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import OTPInput from "@/components/OTPInput";
import {
  GoogleIcon,
  GitHubIcon,
  MailIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  LoadingSpinner,
} from "@/components/AuthIcons";

type AuthStep = "email" | "otp" | "success";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<AuthStep>("email");
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otpError, setOtpError] = useState(false);
  const [resendTimer, setResendTimer] = useState(59);
  const [socialLoading, setSocialLoading] = useState<"google" | "github" | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === "otp" && resendTimer > 0) {
      interval = setInterval(() => setResendTimer((p) => p - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setIsSendingCode(true);
    const res = await requestOtp(email);
    setIsSendingCode(false);
    if (res.ok) {
      toast.success("Secure code sent to your email.");
      setStep("otp");
      setResendTimer(59);
      setOtpError(false);
    } else {
      toast.error(res.message || "Failed to send secure code.");
    }
  };

  const handleOTPSubmit = async (code: string) => {
    setIsVerifying(true);
    setOtpError(false);
    const result = await signIn("credentials", { email, otp: code, redirect: false });
    setIsVerifying(false);
    if (result?.error) {
      setOtpError(true);
      toast.error("Invalid OTP code. Please try again.");
    } else {
      toast.success("Successfully authenticated!");
      setStep("success");
      const session = await getSession();
      const isAdmin = session?.role === "ADMIN";
      const needsOnboarding = !isAdmin && session?.onboardingCompleted === false;
      const destination = isAdmin ? "/admin/levels" : needsOnboarding ? "/onboarding" : "/dashboard";
      setTimeout(() => router.push(destination), 1500);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    setOtpError(false);
    const res = await requestOtp(email);
    if (res.ok) { toast.success("A new code has been sent!"); setResendTimer(59); }
    else toast.error(res.message || "Failed to resend code.");
  };

  const handleSocialLogin = async (provider: "google" | "github") => {
    setSocialLoading(provider);
    await signIn(provider, { redirectTo: "/" });
  };

  return (
    <div className="si-root">
      {/* ── LEFT PANEL ─────────────────────────────────────────── */}
      <div className="si-left">
        <Link href="/" className="si-logo">
          <div className="si-logo-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
          </div>
          <span className="si-logo-text">AI<span className="si-logo-accent">-BBI</span></span>
        </Link>

        <div className="si-left-body">
          <p className="si-tagline">Learn smarter.<br />Grow faster.</p>
          <p className="si-sub">Your AI-powered path to mastery.</p>

          {/* Simple decorative dots */}
          <div className="si-dots" aria-hidden>
            {Array.from({ length: 25 }).map((_, i) => (
              <span key={i} className="si-dot" />
            ))}
          </div>
        </div>

        <p className="si-copyright">© {new Date().getFullYear()} AI-BBI</p>
      </div>

      {/* ── RIGHT PANEL ────────────────────────────────────────── */}
      <div className="si-right">
        {/* Mobile logo */}
        <Link href="/" className="si-mobile-logo">
          <div className="si-logo-icon" style={{ width: 36, height: 36 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
          </div>
          <span className="si-logo-text">AI<span className="si-logo-accent">-BBI</span></span>
        </Link>

        <div className="si-form-wrap">
          {/* STEP: EMAIL */}
          {step === "email" && (
            <div className="si-step animate-fade-in">
              <h1 className="si-heading">Welcome back</h1>
              <p className="si-desc">Sign in to continue your learning journey.</p>

              <div className="si-socials">
                <button id="signin-google" onClick={() => handleSocialLogin("google")} disabled={socialLoading !== null || isSendingCode} className="si-social-btn">
                  {socialLoading === "google" ? <LoadingSpinner className="si-spin" /> : <GoogleIcon />}
                  <span>Google</span>
                </button>
                <button id="signin-github" onClick={() => handleSocialLogin("github")} disabled={socialLoading !== null || isSendingCode} className="si-social-btn">
                  {socialLoading === "github" ? <LoadingSpinner className="si-spin" /> : <GitHubIcon className="si-gh-icon" />}
                  <span>GitHub</span>
                </button>
              </div>

              <div className="si-divider"><span>or</span></div>

              <form onSubmit={handleEmailSubmit} className="si-form">
                <div className="si-field">
                  <label htmlFor="email" className="si-label">Email address</label>
                  <div className="si-input-wrap">
                    <MailIcon className="si-input-icon" />
                    <input
                      id="email"
                      type="email"
                      required
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isSendingCode}
                      className="si-input"
                    />
                  </div>
                </div>
                <button type="submit" id="signin-submit" disabled={isSendingCode || !email} className="si-btn-primary">
                  {isSendingCode ? <><LoadingSpinner className="si-spin" /><span>Sending...</span></> : "Continue with Email"}
                </button>
              </form>
            </div>
          )}

          {/* STEP: OTP */}
          {step === "otp" && (
            <div className="si-step animate-scale-in">
              <button onClick={() => setStep("email")} disabled={isVerifying} className="si-back">
                <ArrowLeftIcon width={14} height={14} /> Back
              </button>
              <h1 className="si-heading">Check your inbox</h1>
              <p className="si-desc">Enter the 6-digit code sent to <strong style={{ color: "#fff" }}>{email}</strong></p>
              <OTPInput onSubmit={handleOTPSubmit} isVerifying={isVerifying} hasError={otpError} />
              <div className="si-resend">
                {resendTimer > 0
                  ? <span>Resend in <strong style={{ color: "#155EEF" }}>{resendTimer}s</strong></span>
                  : <button onClick={handleResend} className="si-resend-btn">Resend Code</button>}
              </div>
            </div>
          )}

          {/* STEP: SUCCESS */}
          {step === "success" && (
            <div className="si-step si-success animate-scale-in">
              <div className="si-success-icon"><CheckCircleIcon className="w-9 h-9" /></div>
              <h1 className="si-heading">You&apos;re in!</h1>
              <p className="si-desc">Redirecting you to your dashboard...</p>
              <div className="si-redirecting"><LoadingSpinner className="si-spin" /><span>Loading...</span></div>
            </div>
          )}

          {step !== "success" && (
            <p className="si-switch">
              New to AI-BBI? <Link href="/signup" className="si-link">Create an account</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
