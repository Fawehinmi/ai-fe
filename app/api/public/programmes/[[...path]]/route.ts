import { NextResponse, type NextRequest } from "next/server";
import { proxyToBackend, safePath } from "@/lib/backend-proxy";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ path?: string[] }> };

/** Public programme information. No sign-in needed. */
async function handler(req: NextRequest, { params }: Context) {
  const { path = [] } = await params;
  const joined = path.length ? safePath(path) : "";
  if (joined === null) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return proxyToBackend(req, `/programmes${joined ? `/${joined}` : ""}`, { auth: false });
}

export { handler as GET };
