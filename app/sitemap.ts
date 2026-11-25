import type { MetadataRoute } from "next";
import { getHome, getShortCourses } from "@/lib/site-data";

const BASE = (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [home, courses] = await Promise.all([getHome(), getShortCourses()]);
  const pages = ["", "/programmes", "/short-courses", "/admissions", "/about", "/faq", "/contact", "/privacy", "/terms", "/refunds"];
  return [
    ...pages.map((path) => ({ url: `${BASE}${path}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.7 })),
    ...(home?.programmes ?? []).map((programme) => ({ url: `${BASE}/programmes/${programme.slug}`, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...(courses ?? []).map((course) => ({ url: `${BASE}/short-courses/${course._id}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
