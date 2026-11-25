import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/lib/auth-server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:7000";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ assessmentId: string }> }
) {
  const token = await getAccessToken();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { assessmentId } = await params;
  const body = await req.json();

  const res = await fetch(`${BACKEND_URL}/student/quizzes/${assessmentId}/submit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  return NextResponse.json(data, { status: res.status });
}
