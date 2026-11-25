import { NextResponse, type NextRequest } from "next/server";
import { proxyToBackend, safePath } from "@/lib/backend-proxy";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ path: string[] }> };

/** /api/activity-attempts/<anything> goes to the backend's /activity-attempts/<anything> */
async function handler(req: NextRequest, { params }: Context) {
  const { path } = await params;
  const joined = safePath(path);
  if (!joined) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return proxyToBackend(req, `/activity-attempts/${joined}`);
}

export { handler as GET, handler as POST, handler as PUT };
