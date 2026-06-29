import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/lib/auth-server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:7000";

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = await getAccessToken();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const res = await fetch(
    `${BACKEND_URL}/admin/placement-questions/${id}/activate`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
