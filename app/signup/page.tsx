"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { requestSignup } from "@/app/actions/auth";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import GlassCard from "@/components/GlassCard";
import OTPInput from "@/components/OTPInput";
import {
  GoogleIcon,
  GitHubIcon,
  MailIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  LoadingSpinner,
  BookOpenIcon,
  UserIcon,
} from "@/components/AuthIcons";

type AuthStep = "details" | "otp" | "success";

export default function SignUpPage() {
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

  // Theme state to easily toggle and preview light/dark modes
  const [isDark, setIsDark] = useState(true);

  // Sync state with HTML class
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDark]);

  // Sync with user's system preferences on mount
  useEffect(() => {
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setIsDark(systemPrefersDark);
  }, []);

  // Capture referral code from ?ref= query param
  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) setReferralCode(ref.toUpperCase());
  }, [searchParams]);

  // OTP Countdown timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === "otp" && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  // Handle email submission (Step 1 -> Step 2)
  const handleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !email.includes("@")) return;

    const nameParts = name.trim().split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

    setIsSendingCode(true);
    const res = await requestSignup(email, firstName, lastName, referralCode ?? undefined);
    setIsSendingCode(false);

    if (res.ok) {
      toast.success("Activation code sent to your email.");
      setStep("otp");
      setResendTimer(59);
      setOtpError(false);
    } else {
      toast.error(res.message || "Failed to create account.");
    }
  };

  // Handle OTP submission (Step 2 -> Step 3)
  const handleOTPSubmit = async (code: string) => {
    setIsVerifying(true);
    setOtpError(false);

    const result = await signIn("credentials", {
      email,
      otp: code,
      redirect: false,
    });

    setIsVerifying(false);

    if (result?.error) {
      setOtpError(true);
      toast.error("Invalid OTP code. Please try again.");
    } else {
      toast.success("Account activated successfully!");
      setStep("success");
      // New users always need to complete onboarding
      setTimeout(() => router.push("/onboarding"), 1500);
    }
  };

  // Handle Resend Code
  const handleResend = async () => {
    if (resendTimer > 0) return;
    setOtpError(false);

    const nameParts = name.trim().split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

    const res = await requestSignup(email, firstName, lastName, referralCode ?? undefined);
    if (res.ok) {
      toast.success("A new code has been sent!");
      setResendTimer(59);
    } else {
      toast.error(res.message || "Failed to resend code.");
    }
  };

  // Handle Social Sign Up
  const handleSocialSignUp = async (provider: "google" | "github") => {
    setSocialLoading(provider);
    await signIn(provider, { redirectTo: "/" });
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 relative overflow-hidden transition-colors duration-300 bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">

      {/* Subtle modern Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />

      {/* Light / Dark Mode floating selector */}
      <div className="absolute top-6 right-6 z-50">
        <button
          onClick={() => setIsDark(!isDark)}
          className="p-3 rounded-full glass-panel hover:scale-110 active:scale-95 transition-all duration-200 border border-slate-200 dark:border-slate-800 shadow-md text-slate-600 dark:text-slate-300"
          aria-label="Toggle themes"
          title="Toggle Light / Dark mode"
        >
          {isDark ? (
            // Sun Icon for Light Mode preview
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
          ) : (
            // Moon Icon for Dark Mode preview
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
          )}
        </button>
      </div>

      {/* Decorative E-Learning Tags for Visual Appeal */}
      <div className="hidden lg:block absolute left-12 xl:left-24 top-1/4 animate-float opacity-80">
        <div className="px-4 py-2 rounded-full glass-panel border border-brand-200/40 dark:border-blue-500/10 text-xs font-semibold text-brand-600 dark:text-brand-400 flex items-center gap-2 shadow-lg">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-500 animate-pulse" />
          Interactive Quizzes
        </div>
      </div>
      <div className="hidden lg:block absolute right-12 xl:right-24 top-1/3 animate-float-delayed opacity-80">
        <div className="px-4 py-2 rounded-full glass-panel border border-brand-200/40 dark:border-blue-500/10 text-xs font-semibold text-brand-600 dark:text-brand-400 flex items-center gap-2 shadow-lg">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
          AI Learning Guide
        </div>
      </div>
      <div className="hidden lg:block absolute left-20 xl:left-32 bottom-1/4 animate-float-delayed opacity-70">
        <div className="px-4 py-2 rounded-full glass-panel border border-brand-200/40 dark:border-blue-500/10 text-xs font-semibold text-brand-600 dark:text-brand-400 flex items-center gap-2 shadow-lg">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          Self-Paced Paths
        </div>
      </div>

      {/* Main Container */}
      <div className="w-full flex flex-col items-center">
        {/* Brand Header */}
        <Link href="/" className="flex items-center gap-2 mb-8 group hover:scale-105 transition-all duration-300">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-[0_4px_12px_rgba(37,99,235,0.3)]">
            <BookOpenIcon className="w-5.5 h-5.5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
            Aura<span className="text-brand-500">Learn</span>
          </span>
        </Link>

        {/* Central Card */}
        <GlassCard>
          {step === "details" && (
            <div className="space-y-5 animate-fade-in">
              {/* Referral code banner */}
              {referralCode && (
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400">
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                  <span>Referral code <strong>{referralCode}</strong> applied! You were invited by a friend.</span>
                </div>
              )}

              <div className="text-center space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Join the platform
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Create your free account and start your learning journey
                </p>
              </div>

              {/* Social Login Buttons */}
              <div className="grid grid-cols-2 gap-3.5">
                <button
                  onClick={() => handleSocialSignUp("google")}
                  disabled={socialLoading !== null || isSendingCode}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl glass-input hover:bg-slate-100/50 dark:hover:bg-slate-800/40 font-medium text-sm transition-all duration-200 disabled:opacity-50 active:scale-[0.98] outline-none cursor-pointer"
                >
                  {socialLoading === "google" ? (
                    <LoadingSpinner className="text-slate-500 dark:text-slate-400" />
                  ) : (
                    <GoogleIcon />
                  )}
                  <span>Google</span>
                </button>
                <button
                  onClick={() => handleSocialSignUp("github")}
                  disabled={socialLoading !== null || isSendingCode}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl glass-input hover:bg-slate-100/50 dark:hover:bg-slate-800/40 font-medium text-sm transition-all duration-200 disabled:opacity-50 active:scale-[0.98] outline-none cursor-pointer"
                >
                  {socialLoading === "github" ? (
                    <LoadingSpinner className="text-slate-500 dark:text-slate-400" />
                  ) : (
                    <GitHubIcon className="text-slate-800 dark:text-slate-100" />
                  )}
                  <span>GitHub</span>
                </button>
              </div>

              {/* Divider */}
              <div className="relative flex items-center my-5">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800/80"></div>
                <span className="flex-shrink mx-4 text-xs font-semibold text-slate-400 uppercase tracking-widest">
                  or email sign up
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800/80"></div>
              </div>

              {/* Details Form */}
              <form onSubmit={handleDetailsSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Full Name
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none">
                      <UserIcon className="w-5 h-5" />
                    </span>
                    <input
                      id="name"
                      type="text"
                      required
                      placeholder="Emma Watson"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={isSendingCode}
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl glass-input text-sm outline-none transition-all duration-200 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Email Address
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none">
                      <MailIcon className="w-5 h-5" />
                    </span>
                    <input
                      id="email"
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isSendingCode}
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl glass-input text-sm outline-none transition-all duration-200 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="referral" className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Referral Code <span className="text-slate-500 dark:text-slate-600 font-normal normal-case">(optional)</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="18" cy="5" r="3" />
                        <circle cx="6" cy="12" r="3" />
                        <circle cx="18" cy="19" r="3" />
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                      </svg>
                    </span>
                    <input
                      id="referral"
                      type="text"
                      placeholder="e.g A3F9C1B2"
                      value={referralCode ?? ""}
                      onChange={(e) => setReferralCode(e.target.value.toUpperCase() || null)}
                      disabled={isSendingCode}
                      maxLength={12}
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl glass-input text-sm outline-none transition-all duration-200 text-slate-900 dark:text-white uppercase tracking-widest font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSendingCode || !name || !email}
                  className="w-full py-3.5 px-4 rounded-2xl bg-brand-600 hover:bg-brand-500 disabled:bg-brand-600/50 text-white font-semibold text-sm transition-all duration-300 shadow-[0_4px_20px_rgba(37,99,235,0.25)] dark:shadow-[0_4px_20px_rgba(59,130,246,0.15)] flex items-center justify-center gap-2 active:scale-[0.99] cursor-pointer"
                >
                  {isSendingCode ? (
                    <>
                      <LoadingSpinner />
                      <span>Creating account...</span>
                    </>
                  ) : (
                    <span>Create Secure Account</span>
                  )}
                </button>
              </form>
            </div>
          )}

          {step === "otp" && (
            <div className="space-y-6 animate-scale-in">
              {/* Back Button */}
              <button
                onClick={() => setStep("details")}
                disabled={isVerifying}
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 hover:text-brand-500 dark:hover:text-brand-400 transition-colors duration-200 outline-none cursor-pointer"
              >
                <ArrowLeftIcon />
                <span>Back to details</span>
              </button>

              <div className="text-center space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Verify your account
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Enter the 6-digit activation code sent to <span className="font-semibold text-slate-800 dark:text-slate-200">{email}</span>
                </p>
              </div>

              {/* OTP Field Component */}
              <OTPInput
                onSubmit={handleOTPSubmit}
                isVerifying={isVerifying}
                hasError={otpError}
              />

              {/* Resend and Info options */}
              <div className="flex flex-col items-center gap-3 pt-3">
                <div className="text-xs text-slate-400">
                  {resendTimer > 0 ? (
                    <span>
                      Resend code in <span className="font-semibold text-brand-500">{resendTimer}s</span>
                    </span>
                  ) : (
                    <button
                      onClick={handleResend}
                      className="text-brand-500 dark:text-brand-400 hover:underline font-semibold transition-colors duration-150 cursor-pointer"
                    >
                      Resend Code
                    </button>
                  )}
                </div>

                <div className="text-xs text-slate-400/80 italic">
                  Tip: Use <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 font-mono text-slate-600 dark:text-slate-300">123456</code> to mock sign up or <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 font-mono text-slate-600 dark:text-slate-300">000000</code> to test error shake.
                </div>
              </div>
            </div>
          )}

          {step === "success" && (
            <div className="text-center py-6 space-y-5 animate-scale-in">
              <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 flex items-center justify-center animate-bounce">
                <CheckCircleIcon className="w-9 h-9" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Account Activated!
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                  Congratulations <span className="font-semibold text-brand-500">{name || "learner"}</span>, you have successfully signed up. Let&apos;s build your learning profile.
                </p>
              </div>

              {/* Spinner simulating navigation */}
              <div className="flex justify-center gap-2 text-xs font-semibold text-slate-400/90 items-center pt-2">
                <LoadingSpinner className="w-4 h-4 text-brand-500" />
                <span>Redirecting to onboarding...</span>
              </div>
            </div>
          )}
        </GlassCard>

        {/* Bottom Switcher */}
        {step !== "success" && (
          <p className="mt-6 text-sm text-slate-500 dark:text-slate-400 animate-slide-up">
            Already have an account?{" "}
            <Link
              href="/signin"
              className="font-semibold text-brand-600 dark:text-brand-400 hover:underline transition-colors duration-150"
            >
              Sign In
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
