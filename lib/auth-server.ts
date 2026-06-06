import "server-only";
import { getToken } from "next-auth/jwt";
import { cookies, headers } from "next/headers";
import { NextRequest } from "next/server";
import { auth } from "@/auth";

/**
 * Server-only utility to extract the access token directly from the
 * encrypted session cookie. This ensures the token is never exposed
 * to the client application.
 */
export async function getAccessToken() {
  // Construct a dummy request so getToken can read the cookies
  // since we are calling this server-side, likely in a Server Action or Route Handler.
  const req = {
    headers: await headers(),
    cookies: await cookies(),
  } as any;

  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
    secureCookie: process.env.NODE_ENV === "production",
  });

  return token?.accessToken;
}

/**
 * Helper to get the current Auth.js session server-side.
 * This session object deliberately omits the accessToken.
 */
export async function getSession() {
  return await auth();
}
