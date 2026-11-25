import { type NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/backend-proxy";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ lessonId: string }> };

/** The solution to a coding exercise. The backend checks the learner may see it. */
export async function GET(req: NextRequest, { params }: Context) {
  const { lessonId } = await params;
  return proxyToBackend(req, `/lessons/${encodeURIComponent(lessonId)}/solution`);
}
