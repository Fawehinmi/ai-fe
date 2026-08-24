import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/lib/auth-server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:7000";

export async function GET(_req: NextRequest) {
  const token = await getAccessToken();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Decode JWT to get userId and email (the token is already verified server-side)
  const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString());

  // Fetch user info and rewards in parallel
  const [userRes, rewardsRes] = await Promise.all([
    fetch(`${BACKEND_URL}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    fetch(`${BACKEND_URL}/rewards/me`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
  ]);

  const user = userRes.ok ? await userRes.json() : null;
  const rewardSummary = rewardsRes.ok ? await rewardsRes.json() : { totalEarned: 0, rewardCount: 0, rewards: [] };

  const referralCode = user?.referralCode ?? null;
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const referralLink = referralCode ? `${baseUrl}/signup?ref=${referralCode}` : null;

  return NextResponse.json({
    referralCode,
    referralLink,
    user: {
      email: user?.email ?? payload.email,
      firstName: user?.firstName,
      lastName: user?.lastName,
      role: user?.role,
      streakCount: user?.streakCount ?? 0,
      longestStreak: user?.longestStreak ?? 0,
      lastStreakDate: user?.lastStreakDate ?? null,
    },
    rewardSummary,
  });
}
