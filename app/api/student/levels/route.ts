import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:7000";

export async function GET(req: NextRequest) {
  // Public endpoint in backend, no token needed but we can pass it if we have it
  const res = await fetch(`${BACKEND_URL}/learner-levels`);
  
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  return NextResponse.json(data, { status: res.status });
}
