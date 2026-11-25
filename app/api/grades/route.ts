import { type NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/backend-proxy";

export const dynamic = "force-dynamic";

/** The learner's grades across their courses */
export async function GET(req: NextRequest) {
  return proxyToBackend(req, "/grades");
}
