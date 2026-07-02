import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import Credentials from "next-auth/providers/credentials";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google,
    GitHub,
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.otp) return null;

        const backendUrl = process.env.BACKEND_URL || "http://localhost:7000";
        try {
          const res = await fetch(`${backendUrl}/auth/verify-otp`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: credentials.email,
              otp: credentials.otp,
            }),
          });

          if (!res.ok) {
            return null;
          }

          const data = await res.json();
          // Backend returns { access_token: string, newUser: boolean }
          
          if (data.access_token) {
            // Decode the JWT to get the role using atob (Edge-compatible)
            const payload = JSON.parse(atob(data.access_token.split('.')[1]));
            return {
              id: credentials.email as string, // id is required by next-auth User type
              email: credentials.email as string,
              accessToken: data.access_token,
              newUser: data.newUser,
              role: payload.role,
              onboardingCompleted: payload.onboardingCompleted,
            };
          }
          return null;
        } catch (e) {
          console.error("Authorize Error:", e);
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      // For OAuth providers, send email and provider to backend to get access token
      if (account?.provider === "google" || account?.provider === "github") {
        const backendUrl = process.env.BACKEND_URL || "http://localhost:7000";
        try {
          const res = await fetch(`${backendUrl}/auth/provider`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: user.email,
              provider: account.provider,
            }),
          });

          if (res.ok) {
            const data = await res.json();
            // Decode JWT to get role using atob (Edge-compatible)
            const payload = JSON.parse(atob(data.access_token.split('.')[1]));
            // Attach token to the user object so it can be passed to the jwt callback
            user.accessToken = data.access_token;
            user.newUser = data.newUser;
            user.role = payload.role;
            user.onboardingCompleted = payload.onboardingCompleted;
            return true;
          }
          return false;
        } catch (e) {
          console.error(`OAuth Backend Sync Error (${account.provider}):`, e);
          return false;
        }
      }
      return true; // Credentials sign-in is handled in authorize()
    },
    async jwt({ token, user }) {
      // Initial sign in
      if (user) {
        token.accessToken = user.accessToken;
        token.newUser = user.newUser;
        token.role = user.role;
        token.onboardingCompleted = user.onboardingCompleted;
      }
      return token;
    },
    async session({ session, token }) {
      // Send properties to the client, like an access_token and user id from a provider.
      // Deliberately NOT exposing accessToken to the client session
      if (token?.newUser !== undefined) {
         session.newUser = token.newUser as boolean;
      }
      if (token?.role) {
         session.role = token.role as string;
      }
      if (token?.onboardingCompleted !== undefined) {
         session.onboardingCompleted = token.onboardingCompleted as boolean;
      }
      return session;
    },
  },
});
