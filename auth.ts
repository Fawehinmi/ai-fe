import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:7000";

interface BackendClaims {
  sub?: string;
  email?: string;
  role?: string;
  onboardingCompleted?: boolean;
  firstName?: string;
  lastName?: string;
  /** Expiry, in seconds since 1970 */
  exp?: number;
}

/** Reads the claims inside the backend's token. The backend signs it; here we only read it. */
function readClaims(token: string): BackendClaims {
  const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function joinName(first?: string, last?: string): string | undefined {
  const name = [first, last].filter(Boolean).join(" ").trim();
  return name || undefined;
}

function splitName(name?: string | null): { firstName?: string; lastName?: string } {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") || undefined };
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google,
    GitHub,
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        otp: { label: "Code", type: "text" },
      },
      async authorize(credentials) {
        const email = typeof credentials?.email === "string" ? credentials.email : "";
        const otp = typeof credentials?.otp === "string" ? credentials.otp : "";
        if (!email || !otp) return null;

        try {
          const res = await fetch(`${BACKEND_URL}/auth/verify-otp`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, otp }),
          });
          if (!res.ok) return null;

          const data: { access_token?: string; newUser?: boolean } = await res.json();
          if (!data.access_token) return null;

          const claims = readClaims(data.access_token);
          return {
            id: claims.sub ?? email,
            email,
            name: joinName(claims.firstName, claims.lastName),
            accessToken: data.access_token,
            accessTokenExpires: claims.exp ? claims.exp * 1000 : undefined,
            newUser: data.newUser,
            role: claims.role,
            onboardingCompleted: claims.onboardingCompleted,
          };
        } catch (error) {
          console.error("Email sign-in failed", error);
          return null;
        }
      },
    }),
  ],
  // Sign-in problems come back to our own sign-in page instead of the default error page
  pages: { signIn: "/signin", error: "/signin" },
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google" && account?.provider !== "github") return true;
      if (!user.email) return false;

      const { firstName, lastName } = splitName(user.name);
      try {
        const res = await fetch(`${BACKEND_URL}/auth/provider`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            // Proves to the backend that this request comes from our own server
            "x-internal-secret": process.env.INTERNAL_API_SECRET ?? "",
          },
          body: JSON.stringify({ email: user.email, firstName, lastName, provider: account.provider }),
        });
        if (!res.ok) {
          console.error(`The backend refused ${account.provider} sign-in (status ${res.status})`);
          return false;
        }

        const data: { access_token: string; newUser?: boolean } = await res.json();
        const claims = readClaims(data.access_token);
        user.accessToken = data.access_token;
        user.accessTokenExpires = claims.exp ? claims.exp * 1000 : undefined;
        user.newUser = data.newUser;
        user.role = claims.role;
        user.onboardingCompleted = claims.onboardingCompleted;
        return true;
      } catch (error) {
        console.error(`${account.provider} sign-in failed`, error);
        return false;
      }
    },

    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.accessTokenExpires = user.accessTokenExpires;
        token.newUser = user.newUser;
        token.role = user.role;
        token.onboardingCompleted = user.onboardingCompleted;
      }

      // The onboarding page reports completion through useSession().update()
      if (trigger === "update" && session && typeof session === "object" && "onboardingCompleted" in session) {
        token.onboardingCompleted = Boolean((session as { onboardingCompleted?: unknown }).onboardingCompleted);
      }

      // End the session when the backend token expires, instead of showing broken pages
      if (typeof token.accessTokenExpires === "number" && Date.now() >= token.accessTokenExpires) {
        return null;
      }
      return token;
    },

    async session({ session, token }) {
      // The access token itself stays on the server and is never sent to the browser
      if (token.newUser !== undefined) session.newUser = token.newUser;
      if (token.role) session.role = token.role;
      if (token.onboardingCompleted !== undefined) session.onboardingCompleted = token.onboardingCompleted;
      return session;
    },
  },
});
