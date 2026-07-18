import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/lib/auth-server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:7000";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const token = await getAccessToken();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { courseId } = await params;
  const res = await fetch(`${BACKEND_URL}/enrollments/${courseId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  
  if (res.status === 404) return NextResponse.json(null, { status: 404 });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  return NextResponse.json(data, { status: res.status });
}

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const token = await getAccessToken();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { courseId } = await params;
  const res = await fetch(`${BACKEND_URL}/enrollments/${courseId}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  return NextResponse.json(data, { status: res.status });
}
