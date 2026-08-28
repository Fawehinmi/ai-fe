"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { requestSignup } from "@/app/actions/auth";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import OTPInput from "@/components/OTPInput";
import {
  GoogleIcon,
  GitHubIcon,
  MailIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  LoadingSpinner,
  UserIcon,
} from "@/components/AuthIcons";

type AuthStep = "details" | "otp" | "success";

export default function SignUpPage() {
  return (
    <React.Suspense fallback={
      <div className="si-root flex items-center justify-center min-h-screen">
        <LoadingSpinner className="text-white w-8 h-8" />
      </div>
    }>
      <SignUpContent />
    </React.Suspense>
  );
}

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<AuthStep>("details");
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otpError, setOtpError] = useState(false);
  const [resendTimer, setResendTimer] = useState(59);
  const [socialLoading, setSocialLoading] = useState<"google" | "github" | null>(null);
  const [referralCode, setReferralCode] = useState<string | null>(null);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) setReferralCode(ref.toUpperCase());
  }, [searchParams]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === "otp" && resendTimer > 0) {
      interval = setInterval(() => setResendTimer((p) => p - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  const handleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !email.includes("@")) return;
    const [firstName, ...rest] = name.trim().split(" ");
    const lastName = rest.join(" ");
    setIsSendingCode(true);
    const res = await requestSignup(email, firstName, lastName, referralCode ?? undefined);
    setIsSendingCode(false);
    if (res.ok) {
      toast.success("Activation code sent to your email.");
      setStep("otp"); setResendTimer(59); setOtpError(false);
    } else {
      toast.error(res.message || "Failed to create account.");
    }
  };

  const handleOTPSubmit = async (code: string) => {
    setIsVerifying(true); setOtpError(false);
    const result = await signIn("credentials", { email, otp: code, redirect: false });
    setIsVerifying(false);
    if (result?.error) { setOtpError(true); toast.error("Invalid OTP code. Please try again."); }
    else { toast.success("Account activated!"); setStep("success"); setTimeout(() => router.push("/onboarding"), 1500); }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    setOtpError(false);
    const [firstName, ...rest] = name.trim().split(" ");
    const lastName = rest.join(" ");
    const res = await requestSignup(email, firstName, lastName, referralCode ?? undefined);
    if (res.ok) { toast.success("A new code has been sent!"); setResendTimer(59); }
    else toast.error(res.message || "Failed to resend code.");
  };

  const handleSocialSignUp = async (provider: "google" | "github") => {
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
          <p className="si-tagline">Start learning<br />from day one.</p>
          <p className="si-sub">Join 50,000+ learners on AI-BBI.</p>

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
          {/* STEP: DETAILS */}
          {step === "details" && (
            <div className="si-step animate-fade-in">
              {referralCode && (
                <div className="si-referral-badge">
                  <svg className="si-ref-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                  Referral <strong>{referralCode}</strong> applied
                </div>
              )}

              <h1 className="si-heading">Create account</h1>
              <p className="si-desc">Free forever. No credit card required.</p>

              <div className="si-socials">
                <button id="signup-google" onClick={() => handleSocialSignUp("google")} disabled={socialLoading !== null || isSendingCode} className="si-social-btn">
                  {socialLoading === "google" ? <LoadingSpinner className="si-spin" /> : <GoogleIcon />}
                  <span>Google</span>
                </button>
                <button id="signup-github" onClick={() => handleSocialSignUp("github")} disabled={socialLoading !== null || isSendingCode} className="si-social-btn">
                  {socialLoading === "github" ? <LoadingSpinner className="si-spin" /> : <GitHubIcon className="si-gh-icon" />}
                  <span>GitHub</span>
                </button>
              </div>

              <div className="si-divider"><span>or</span></div>

              <form onSubmit={handleDetailsSubmit} className="si-form">
                <div className="si-field">
                  <label htmlFor="name" className="si-label">Full name</label>
                  <div className="si-input-wrap">
                    <UserIcon className="si-input-icon" />
                    <input id="name" type="text" required placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} disabled={isSendingCode} className="si-input" />
                  </div>
                </div>
                <div className="si-field">
                  <label htmlFor="email" className="si-label">Email address</label>
                  <div className="si-input-wrap">
                    <MailIcon className="si-input-icon" />
                    <input id="email" type="email" required placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSendingCode} className="si-input" />
                  </div>
                </div>
                <div className="si-field">
                  <label htmlFor="referral" className="si-label">Referral code <span className="si-optional">(optional)</span></label>
                  <div className="si-input-wrap">
                    <svg className="si-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                    </svg>
                    <input id="referral" type="text" placeholder="e.g. A3F9C1B2" value={referralCode ?? ""} onChange={(e) => setReferralCode(e.target.value.toUpperCase() || null)} disabled={isSendingCode} maxLength={12} className="si-input si-mono" />
                  </div>
                </div>
                <button type="submit" id="signup-submit" disabled={isSendingCode || !name || !email} className="si-btn-primary">
                  {isSendingCode ? <><LoadingSpinner className="si-spin" /><span>Creating account...</span></> : "Create Free Account"}
                </button>
              </form>

              <p className="si-terms">By continuing, you agree to our <span>Terms</span> and <span>Privacy Policy</span>.</p>
            </div>
          )}

          {/* STEP: OTP */}
          {step === "otp" && (
            <div className="si-step animate-scale-in">
              <button onClick={() => setStep("details")} disabled={isVerifying} className="si-back">
                <ArrowLeftIcon width={14} height={14} /> Back
              </button>
              <h1 className="si-heading">Verify your account</h1>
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
              <h1 className="si-heading">Account activated!</h1>
              <p className="si-desc">Welcome{name ? `, ${name.split(" ")[0]}` : ""}! Let&apos;s build your profile.</p>
              <div className="si-redirecting"><LoadingSpinner className="si-spin" /><span>Redirecting to onboarding...</span></div>
            </div>
          )}

          {step !== "success" && (
            <p className="si-switch">
              Already have an account? <Link href="/signin" className="si-link">Sign In</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
