import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/lib/auth-server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:7000";

/** GET /api/onboarding/test/skills?skillIds=id1,id2 — fetch placement test questions per skill */
export async function GET(req: NextRequest) {
  const token = await getAccessToken();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const skillIds = req.nextUrl.searchParams.get("skillIds") ?? "";
  const res = await fetch(
    `${BACKEND_URL}/learner/placement-test/skills?skillIds=${skillIds}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
