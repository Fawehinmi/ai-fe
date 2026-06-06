import { NextResponse } from "next/server";
import { getAccessToken } from "@/lib/auth-server";

export async function GET() {
  const token = await getAccessToken();

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const backendUrl = process.env.BACKEND_URL || "http://localhost:7000";

  try {
    const res = await fetch(`${backendUrl}/auth/profile`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch profile from backend" },
        { status: res.status }
      );
    }

    // The profile endpoint currently returns a raw string: "protected route"
    // We handle it as text rather than json for now.
    const data = await res.text();
    return NextResponse.json({ data });
  } catch (error) {
    console.error("BFF proxy error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
