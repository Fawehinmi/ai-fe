import { NextResponse } from "next/server";
import { getAccessToken } from "@/lib/auth-server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:7000";

/** Marks onboarding as finished for the signed-in learner. */
export async function POST() {
  const token = await getAccessToken();
  if (!token) {
    return NextResponse.json({ message: "Your session has ended. Sign in again." }, { status: 401 });
  }

  const res = await fetch(`${BACKEND_URL}/users/me/onboarding-complete`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  return NextResponse.json(data, { status: res.status });
}
