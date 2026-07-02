import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:7000";

/**
 * Public endpoint — fetches all active learner levels for the level-selection step.
 * No auth token needed since we want to show levels to newly signed-up users.
 */
export async function GET(_req: NextRequest) {
  const res = await fetch(`${BACKEND_URL}/learner-levels`);
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
