import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
    newUser?: boolean;
    role?: string;
    onboardingCompleted?: boolean;
    // We intentionally omit accessToken from the client Session type
  }

  interface User {
    accessToken?: string;
    newUser?: boolean;
    onboardingCompleted?: boolean;
    role?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    newUser?: boolean;
    onboardingCompleted?: boolean;
    role?: string;
  }
}
