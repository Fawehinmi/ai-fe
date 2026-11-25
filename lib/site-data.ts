import "server-only";

/** The backend address, read on the server only */
const BASE = (process.env.BACKEND_URL ?? process.env.BACKEND_URL ?? process.env.API_URL ?? "http://localhost:7000").replace(/\/$/, "");

export interface Institute {
  instituteName?: string;
  tagline?: string;
  logoUrl?: string;
  contactEmail?: string;
  phone?: string;
  whatsapp?: string;
  address?: string;
  mapUrl?: string;
  socials?: Partial<Record<"facebook" | "instagram" | "x" | "linkedin" | "youtube" | "tiktok", string>>;
}

export type FaqGroup = "fees" | "learning" | "certificates" | "robotics" | "general";

export interface SiteContent {
  hero: { headline: string; intro: string };
  about: string;
  faqs: { question: string; answer: string; group: FaqGroup }[];
  legal: { privacy: string; terms: string; refunds: string };
  legalReviewed: boolean;
  updatedAt?: string;
}

export interface SiteData {
  institute: Institute;
  content: SiteContent;
}

export interface PathLevel {
  _id: string;
  name: string;
  description?: string;
  courses: string[];
}

export interface PublicCohort {
  _id: string;
  name: string;
  programme: { title: string; slug: string };
  startDate: string;
  endDate: string | null;
  applicationDeadline: string | null;
  mode: "online" | "hybrid" | "physical";
  venue?: string;
  price: number;
  instalmentCount: number;
  placesLeft: number | null;
}

export interface PublicCourse {
  _id: string;
  title: string;
  description: string;
  thumbnail: string | null;
  price: number;
  level: string | null;
  lessons: number;
  minutes: number;
  skills: string[];
  instructors: string[];
  programme: { title: string; slug: string } | null;
}

export interface PublicCourseDetail extends PublicCourse {
  outline: {
    _id: string;
    title: string;
    description: string;
    lessons: { _id: string; title: string; contentType: string; minutes: number | null; isFree: boolean }[];
  }[];
}

export interface HomeData {
  featured: {
    title: string;
    slug: string;
    summary: string;
    duration: string;
    selfPacedOpen: boolean;
    selfPacedPrice: number;
    accessMonths: number;
    path: PathLevel[] | null;
  } | null;
  prices: { shortCourseFrom: number | null; selfPaced: number | null; cohort: { price: number; instalmentCount: number } | null };
  cohorts: PublicCohort[];
  programmes: { title: string; slug: string; summary: string; duration: string; certificateType: string; learningModes: string[]; levels: number }[];
  shortCourses: PublicCourse[];
}

async function get<T>(path: string, revalidate: number): Promise<T | null> {
  try {
    const response = await fetch(`${BASE}${path}`, { next: { revalidate } });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export const getSite = () => get<SiteData>("/public/site", 300);
export const getHome = () => get<HomeData>("/public/home", 120);
export const getCohorts = () => get<PublicCohort[]>("/public/cohorts", 120);
export const getShortCourses = () => get<PublicCourse[]>("/public/courses", 300);
export const getShortCourse = (id: string) => get<PublicCourseDetail>(`/public/courses/${encodeURIComponent(id)}`, 300);

export function naira(amount: number): string {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
}

export function longDate(iso: string): string {
  return new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" }).format(new Date(iso));
}

/** wa.me link from a phone number in any format */
export function whatsappLink(number?: string): string | null {
  const digits = (number ?? "").replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits.startsWith("0") ? `234${digits.slice(1)}` : digits}`;
}

export interface VerifiedCertificate {
  number: string;
  code: string;
  type: string;
  typeLabel: string;
  recipientName: string;
  title: string;
  description: string;
  grade: number | null;
  issuedAt: string;
  status: "valid" | "revoked";
  revokedReason: string;
  institute: { name: string; logoUrl: string; address: string };
}

export const getCertificate = (code: string) => get<VerifiedCertificate>(`/public/certificates/${encodeURIComponent(code)}`, 60);
