import type { BadgeTone } from "@/components/ui";
import type { ApplicationStatus } from "@/lib/api/applications";

export const APPLICATION_TONES: Record<ApplicationStatus, BadgeTone> = {
  placement: "primary",
  under_review: "primary",
  admitted: "success",
  enrolled: "success",
  waitlisted: "neutral",
  rejected: "danger",
  withdrawn: "neutral",
  offer_expired: "danger",
};

/** Statuses staff can still admit from */
export const ADMITTABLE: ApplicationStatus[] = ["placement", "under_review", "waitlisted", "offer_expired"];
