import { NextResponse, type NextRequest } from "next/server";
import { proxyToBackend, safePath } from "@/lib/backend-proxy";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ path: string[] }> };

/** /api/programme-enrollments/<anything> goes to the backend's /programme-enrollments/<anything> */
async function handler(req: NextRequest, { params }: Context) {
  const { path } = await params;
  const joined = safePath(path);
  if (!joined) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return proxyToBackend(req, `/programme-enrollments/${joined}`);
}

export { handler as GET, handler as POST };
