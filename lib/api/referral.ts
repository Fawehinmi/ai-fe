export interface Reward {
  _id: string;
  userId: string;
  type: 'referral' | 'daily_login';
  amount: number;
  description: string;
  referredUserId?: { _id: string; firstName?: string; lastName?: string; email: string } | string;
  status: 'pending' | 'credited';
  createdAt: string;
}

export interface RewardSummary {
  totalEarned: number;
  rewardCount: number;
  rewards: Reward[];
}

export async function getMyRewards(): Promise<RewardSummary> {
  const res = await fetch('/api/student/rewards');
  if (!res.ok) throw new Error('Failed to fetch rewards');
  return res.json();
}

export async function getMyProfile(): Promise<{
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
}> {
  const res = await fetch('/api/student/profile');
  if (!res.ok) throw new Error('Failed to fetch profile');
  return res.json();
}
