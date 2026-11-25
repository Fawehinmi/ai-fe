import { jsonBody, request } from "./http";

export type FaqGroup = "fees" | "learning" | "certificates" | "robotics" | "general";
export const FAQ_GROUPS: { value: FaqGroup; label: string }[] = [
  { value: "fees", label: "Fees and payment" },
  { value: "learning", label: "Learning with us" },
  { value: "certificates", label: "Certificates" },
  { value: "robotics", label: "Robotics bootcamp" },
  { value: "general", label: "Everything else" },
];

export interface EditableSiteContent {
  hero: { headline: string; intro: string };
  about: string;
  faqs: { question: string; answer: string; group: FaqGroup }[];
  legal: { privacy: string; terms: string; refunds: string };
  legalReviewed: boolean;
  updatedAt?: string;
}

export function getSiteContent(): Promise<EditableSiteContent> {
  return request("/api/admin/site-content", undefined, "The website words couldn't be loaded.");
}

export function saveSiteContent(content: EditableSiteContent): Promise<EditableSiteContent> {
  const body = {
    hero: content.hero,
    about: content.about,
    faqs: content.faqs.map((faq) => ({ question: faq.question, answer: faq.answer, group: faq.group })),
    legal: { privacy: content.legal.privacy, terms: content.legal.terms, refunds: content.legal.refunds },
    legalReviewed: content.legalReviewed,
  };
  return request("/api/admin/site-content", jsonBody(body, "PUT"), "The website words weren't saved.");
}

/** Text still in [square brackets], not counting Markdown links */
export function unfinished(text: string): number {
  return (text.match(/\[[^\]]+\](?!\()/g) ?? []).length;
}

export type EnquiryStatus = "new" | "replied" | "closed";
export const TOPIC_LABELS: Record<string, string> = {
  programmes: "A programme or cohort",
  short_courses: "A short course",
  robotics: "The robotics bootcamp",
  payments: "Fees and payments",
  partnership: "Working with us",
  other: "Something else",
};

export interface Enquiry {
  _id: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  status: EnquiryStatus;
  staffNote: string;
  handledBy?: { firstName?: string; lastName?: string } | null;
  handledAt?: string;
  createdAt: string;
}

export function listEnquiries(status: EnquiryStatus | "", page: number) {
  const query = new URLSearchParams({ page: String(page) });
  if (status) query.set("status", status);
  return request<{ items: Enquiry[]; total: number; page: number; pageSize: number; statusCounts: Partial<Record<EnquiryStatus, number>> }>(
    `/api/admin/enquiries?${query}`,
    undefined,
    "Enquiries couldn't be loaded."
  );
}

export function updateEnquiry(id: string, changes: { status?: EnquiryStatus; staffNote?: string }): Promise<Enquiry> {
  return request(`/api/admin/enquiries/${id}`, jsonBody(changes, "PATCH"), "The enquiry wasn't updated.");
}
