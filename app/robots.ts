import type { MetadataRoute } from "next";

const BASE = (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api", "/dashboard", "/learn", "/activities", "/grades", "/notifications", "/discussions", "/schedule", "/payments", "/profile", "/my-programmes", "/applications", "/apply", "/admission-letter", "/signin", "/signup", "/onboarding"],
    },
    sitemap: `${BASE}/sitemap.xml`,
  };
}
