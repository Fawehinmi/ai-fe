import { type NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/backend-proxy";

export const dynamic = "force-dynamic";

/** The contact form. No sign-in needed. */
export async function POST(req: NextRequest) {
  return proxyToBackend(req, "/public/enquiries");
}
