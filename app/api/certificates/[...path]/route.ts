import { NextResponse, type NextRequest } from "next/server";
import { proxyToBackend, safePath } from "@/lib/backend-proxy";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ path: string[] }> };

async function handler(req: NextRequest, { params }: Context) {
  const joined = safePath((await params).path);
  if (!joined) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return proxyToBackend(req, `/certificates/${joined}`);
}

export { handler as GET, handler as POST };
