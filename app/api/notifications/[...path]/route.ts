import { NextResponse, type NextRequest } from "next/server";
import { proxyToBackend, safePath } from "@/lib/backend-proxy";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ path: string[] }> };

/** /api/notifications/<anything> goes to the backend's /notifications/<anything> */
async function handler(req: NextRequest, { params }: Context) {
  const { path } = await params;
  const joined = safePath(path);
  if (!joined) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return proxyToBackend(req, `/notifications/${joined}`);
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH };
