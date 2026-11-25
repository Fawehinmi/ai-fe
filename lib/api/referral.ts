import { request } from "./http";

export interface Reward {
  _id: string;
  userId: string;
  type: "referral" | "daily_login";
  amount: number;
  description: string;
  referredUserId?: { _id: string; firstName?: string; lastName?: string; email: string } | string;
  status: "pending" | "credited";
  createdAt: string;
}

export interface RewardSummary {
  totalEarned: number;
  rewardCount: number;
  rewards: Reward[];
}

export interface MyProfile {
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

export function getMyRewards(): Promise<RewardSummary> {
  return request<RewardSummary>("/api/student/rewards", undefined, "Rewards couldn't be loaded.");
}

export function getMyProfile(): Promise<MyProfile> {
  return request<MyProfile>("/api/student/profile", undefined, "Your profile couldn't be loaded.");
}
