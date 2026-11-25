import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/lib/auth-server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:7000";

export async function GET(req: NextRequest) {
  const token = await getAccessToken();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const levelId = url.searchParams.get("levelId");
  const backendUrl = levelId ? `${BACKEND_URL}/courses?levelId=${levelId}` : `${BACKEND_URL}/learner/courses`;

  const res = await fetch(backendUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  return NextResponse.json(data, { status: res.status });
}
