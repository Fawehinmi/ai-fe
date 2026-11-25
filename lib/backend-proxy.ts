import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { getAccessToken } from "@/lib/auth-server";

const BACKEND_URL = (process.env.BACKEND_URL || "http://localhost:7000").replace(/\/$/, "");
const REQUEST_HEADERS = ["content-type", "accept", "accept-language"];
const RESPONSE_HEADERS = ["content-type", "content-disposition", "cache-control"];

/**
 * Forwards a browser request to the backend with the signed-in user's access token.
 * The body is streamed, so uploads are not held in memory here.
 */
export async function proxyToBackend(req: NextRequest, backendPath: string, options: { auth?: boolean } = {}): Promise<Response> {
  const headers = new Headers();
  for (const name of REQUEST_HEADERS) {
    const value = req.headers.get(name);
    if (value) headers.set(name, value);
  }

  if (options.auth !== false) {
    const token = await getAccessToken();
    if (!token) {
      return NextResponse.json({ message: "Your session has ended. Sign in again." }, { status: 401 });
    }
    headers.set("authorization", `Bearer ${token}`);
  }

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}${backendPath}${req.nextUrl.search}`, {
      method: req.method,
      headers,
      body: hasBody ? req.body : undefined,
      cache: "no-store",
      redirect: "manual",
      ...(hasBody ? { duplex: "half" } : {}),
    } as RequestInit);
  } catch {
    return NextResponse.json({ message: "The server couldn't be reached. Try again in a minute." }, { status: 502 });
  }

  const responseHeaders = new Headers();
  for (const name of RESPONSE_HEADERS) {
    const value = res.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  if (res.status === 204 || res.status === 304) {
    return new NextResponse(null, { status: res.status, headers: responseHeaders });
  }
  return new NextResponse(res.body, { status: res.status, headers: responseHeaders });
}

/** Joins URL path segments safely. Rejects "." and ".." */
export function safePath(segments: string[]): string | null {
  if (segments.some((segment) => segment === "." || segment === ".." || segment === "")) return null;
  return segments.map((segment) => encodeURIComponent(segment)).join("/");
}
