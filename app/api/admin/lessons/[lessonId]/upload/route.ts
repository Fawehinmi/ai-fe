import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/lib/auth-server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:7000";

// Streams the multipart FormData directly to the backend
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  const token = await getAccessToken();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { lessonId } = await params;
  const formData = await req.formData();

  const res = await fetch(`${BACKEND_URL}/admin/lessons/${lessonId}/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
