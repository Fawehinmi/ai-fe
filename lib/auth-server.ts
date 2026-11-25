import "server-only";
import { getToken } from "next-auth/jwt";
import { cookies, headers } from "next/headers";
import { auth } from "@/auth";

/**
 * The backend access token for the signed-in user, read on the server from the
 * encrypted session cookie. Undefined when signed out or when the token has expired.
 */
export async function getAccessToken(): Promise<string | undefined> {
  const req = {
    headers: await headers(),
    cookies: await cookies(),
  } as any;

  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
    secureCookie: process.env.NODE_ENV === "production",
  });

  if (!token?.accessToken) return undefined;
  if (typeof token.accessTokenExpires === "number" && Date.now() >= token.accessTokenExpires) return undefined;
  return token.accessToken;
}

/** The current session on the server. It never includes the access token. */
export async function getSession() {
  return auth();
}
