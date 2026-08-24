"use client";

import { useEffect, useState } from "react";
import { getMyProfile } from "@/lib/api/referral";
import type { RewardSummary } from "@/lib/api/referral";

interface ProfileData {
  referralCode: string | null;
  referralLink: string | null;
  user: {
    email: string;
    firstName?: string;
    lastName?: string;
    role: string;
    streakCount?: number;
    longestStreak?: number;
    lastStreakDate?: string | null;
  };
  rewardSummary: RewardSummary;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    getMyProfile()
      .then(setProfile)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const copyCode = () => {
    if (!profile?.referralCode) return;
    navigator.clipboard.writeText(profile.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyLink = () => {
    if (!profile?.referralLink) return;
    navigator.clipboard.writeText(profile.referralLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-24 text-slate-500">Failed to load profile.</div>
    );
  }

  const { user, referralCode, referralLink, rewardSummary } = profile;
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email;
  const initials = [user.firstName?.[0], user.lastName?.[0]].filter(Boolean).join("").toUpperCase() || "?";

  const rewardTypeLabel: Record<string, string> = {
    referral: "Referral",
    daily_login: "Daily Login",
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">My Profile</h1>
        <p className="text-slate-400 mt-1">Manage your account and track your referral earnings</p>
      </div>

      {/* Profile Card */}
      <div className="p-6 border border-slate-800/60 bg-slate-900/60 rounded-2xl flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white text-xl font-bold shadow-[0_0_24px_rgba(37,99,235,0.35)] shrink-0">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold text-white truncate">{fullName}</h2>
          <p className="text-sm text-slate-400 mt-0.5">{user.email}</p>
          <span className="inline-flex items-center mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-brand-500/10 text-brand-400 border border-brand-500/20">
            {user.role}
          </span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Daily Streak"
          value={`${user.streakCount || 0} ${user.streakCount === 1 ? "Day" : "Days"}`}
          icon={<FlameIcon />}
          accent="amber"
          glow
        />
        <StatCard
          label="Total Earned"
          value={`₦${rewardSummary.totalEarned.toLocaleString()}`}
          icon={<CoinIcon />}
          accent="emerald"
        />
        <StatCard
          label="Total Rewards"
          value={rewardSummary.rewardCount.toString()}
          icon={<GiftIcon />}
          accent="indigo"
        />
        <StatCard
          label="Referral Code"
          value={referralCode ?? "—"}
          icon={<LinkIcon />}
          accent="brand"
          mono
        />
      </div>

      {/* Referral Section */}
      <div className="p-6 border border-slate-800/60 bg-slate-900/60 rounded-2xl space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-500/10 flex items-center justify-center text-brand-400">
            <ShareIcon />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Refer a Friend</h3>
            <p className="text-xs text-slate-500 mt-0.5">Earn 10% of their first purchase</p>
          </div>
        </div>

        {referralCode ? (
          <div className="space-y-3">
            {/* Referral Code */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Your Referral Code</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-slate-800/60 border border-slate-700/50 rounded-xl font-mono text-lg font-bold text-white tracking-[0.2em]">
                  {referralCode}
                </div>
                <button
                  id="copy-referral-code-btn"
                  onClick={copyCode}
                  className="px-4 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-all duration-150 flex items-center gap-2 shrink-0"
                >
                  {copied ? (
                    <>
                      <CheckIcon className="w-4 h-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <CopyIcon className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Referral Link */}
            {referralLink && (
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Referral Link</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-4 py-3 bg-slate-800/60 border border-slate-700/50 rounded-xl text-sm text-slate-300 truncate font-mono">
                    {referralLink}
                  </div>
                  <button
                    id="copy-referral-link-btn"
                    onClick={copyLink}
                    className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-sm font-semibold transition-all duration-150 flex items-center gap-2 shrink-0"
                  >
                    {copiedLink ? (
                      <>
                        <CheckIcon className="w-4 h-4 text-emerald-400" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <CopyIcon className="w-4 h-4" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* How it works */}
            <div className="flex flex-wrap gap-3 pt-1">
              {["Share your code or link", "Friend signs up & buys a course", "You earn 10% automatically"].map(
                (step, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="w-5 h-5 rounded-full bg-brand-500/10 text-brand-400 flex items-center justify-center font-bold text-[10px] shrink-0">
                      {i + 1}
                    </span>
                    {step}
                    {i < 2 && <span className="text-slate-700 hidden sm:inline">→</span>}
                  </div>
                )
              )}
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">No referral code yet. Please complete your profile.</p>
        )}
      </div>

      {/* Reward History */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <GiftIcon />
          </div>
          <h3 className="text-base font-bold text-white">Reward History</h3>
        </div>

        {rewardSummary.rewards.length === 0 ? (
          <div className="p-8 border border-slate-800/60 bg-slate-900/40 rounded-2xl flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-600 mb-4">
              <GiftIcon />
            </div>
            <p className="text-sm font-semibold text-slate-400">No rewards yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              Share your referral code — when a friend makes their first purchase, you&apos;ll earn 10% here!
            </p>
          </div>
        ) : (
          <div className="border border-slate-800/60 bg-slate-900/40 rounded-2xl overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-slate-800/60 bg-slate-900/60">
              <span className="col-span-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">Type</span>
              <span className="col-span-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">Description</span>
              <span className="col-span-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 text-right">Amount</span>
              <span className="col-span-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 text-right">Date</span>
            </div>
            <div className="divide-y divide-slate-800/60">
              {rewardSummary.rewards.map((reward) => {
                const date = new Date(reward.createdAt).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                });
                const referred =
                  reward.referredUserId && typeof reward.referredUserId === "object"
                    ? reward.referredUserId
                    : null;

                return (
                  <div
                    key={reward._id}
                    className="grid grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-slate-800/20 transition-colors"
                  >
                    <div className="col-span-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${
                          reward.type === "referral"
                            ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        {reward.type === "referral" ? <ShareIcon /> : <StarIcon />}
                        {rewardTypeLabel[reward.type] ?? reward.type}
                      </span>
                    </div>
                    <div className="col-span-4 min-w-0">
                      <p className="text-xs text-slate-300 truncate">
                        {referred
                          ? `Referral: ${referred.firstName ?? ""} ${referred.lastName ?? ""}`.trim() ||
                            referred.email
                          : reward.description}
                      </p>
                    </div>
                    <div className="col-span-2 text-right">
                      <span className="text-sm font-bold text-emerald-400">
                        ₦{reward.amount.toLocaleString()}
                      </span>
                    </div>
                    <div className="col-span-2 text-right">
                      <span className="text-xs text-slate-500">{date}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Sub-components ── */

function StatCard({
  label,
  value,
  icon,
  accent = "brand",
  glow = false,
  mono = false,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent?: string;
  glow?: boolean;
  mono?: boolean;
}) {
  const accentMap: Record<string, string> = {
    emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    indigo: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
    brand: "bg-brand-500/10 text-brand-400 border-brand-500/20",
    amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  };
  const valueMap: Record<string, string> = {
    emerald: "text-emerald-400",
    indigo: "text-indigo-400",
    brand: "text-brand-400",
    amber: "text-amber-400",
  };

  return (
    <div
      className={`p-5 border border-slate-800/60 bg-slate-900/60 rounded-2xl flex flex-col gap-3 ${
        glow ? "shadow-[0_0_30px_rgba(245,158,11,0.09)]" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{label}</span>
        <div
          className={`w-8 h-8 rounded-lg border flex items-center justify-center ${accentMap[accent] || accentMap.brand}`}
        >
          {icon}
        </div>
      </div>
      <p className={`text-2xl font-bold ${mono ? "font-mono tracking-widest" : ""} ${valueMap[accent] || valueMap.brand}`}>
        {value}
      </p>
    </div>
  );
}

/* ── Icons ── */
function FlameIcon() {
  return (
    <span className="text-base select-none">🔥</span>
  );
}
function CoinIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v2m0 8v2m-4-6h8" strokeLinecap="round" />
    </svg>
  );
}
function GiftIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 12 20 22 4 22 4 12" />
      <rect x="2" y="7" width="20" height="5" />
      <line x1="12" y1="22" x2="12" y2="7" />
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
    </svg>
  );
}
function LinkIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}
function ShareIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  );
}
function CopyIcon({ className }: { className?: string }) {
  return (
    <svg className={className ?? "w-4 h-4"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}
function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className ?? "w-4 h-4"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function StarIcon() {
  return (
    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}
