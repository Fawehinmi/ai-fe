import { NextResponse, type NextRequest } from "next/server";
import { proxyToBackend, safePath } from "@/lib/backend-proxy";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ path: string[] }> };

/** /api/announcements/<anything> goes to the backend's /announcements/<anything> */
async function handler(req: NextRequest, { params }: Context) {
  const { path } = await params;
  const joined = safePath(path);
  if (!joined) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return proxyToBackend(req, `/announcements/${joined}`);
}

export { handler as GET };
