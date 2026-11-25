import { NextResponse, type NextRequest } from "next/server";
import { proxyToBackend, safePath } from "@/lib/backend-proxy";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ path?: string[] }> };

/** /api/applications/<anything> goes to the backend's /applications/<anything> */
async function handler(req: NextRequest, { params }: Context) {
  const { path = [] } = await params;
  const joined = path.length ? safePath(path) : "";
  if (joined === null) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return proxyToBackend(req, `/applications${joined ? `/${joined}` : ""}`);
}

export { handler as GET, handler as POST, handler as PATCH, handler as DELETE };
