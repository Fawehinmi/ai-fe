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
    /** Highest role */
    role?: string;
    /** All roles */
    roles?: string[];
    onboardingCompleted?: boolean;
    studentId?: string | null;
    // accessToken is deliberately not part of the browser session
  }

  interface User {
    accessToken?: string;
    /** Milliseconds since 1970 */
    accessTokenExpires?: number;
    newUser?: boolean;
    onboardingCompleted?: boolean;
    role?: string;
    roles?: string[];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    accessTokenExpires?: number;
    newUser?: boolean;
    onboardingCompleted?: boolean;
    role?: string;
    roles?: string[];
    studentId?: string | null;
    /** When roles were last checked with the backend */
    accessCheckedAt?: number;
  }
}
