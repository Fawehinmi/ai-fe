import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/lib/auth-server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:7000";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ sectionId: string }> }
) {
  const token = await getAccessToken();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { sectionId } = await params;
  const body = await req.json();
  const res = await fetch(`${BACKEND_URL}/admin/sections/${sectionId}/lessons/reorder`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (res.status === 200) {
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: 200 });
  }
  return new NextResponse(null, { status: res.status });
}
