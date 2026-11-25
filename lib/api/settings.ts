import { jsonBody, request } from "./http";

export type SocialKey = "facebook" | "instagram" | "x" | "linkedin" | "youtube" | "tiktok";

export interface GradingWeights {
  quizzes: number;
  assignments: number;
  project: number;
}

export interface PlatformSettings {
  instituteName: string;
  tagline: string;
  logoUrl: string;
  contactEmail: string;
  phone: string;
  whatsapp: string;
  address: string;
  mapUrl: string;
  socials: Partial<Record<SocialKey, string>>;
  currency: string;
  defaultPassMark: number;
  gradingWeights: GradingWeights;
  studentIdPrefix: string;
  certificatePrefix: string;
  updatedAt?: string;
}

export type SettingsUpdate = Omit<PlatformSettings, "currency" | "updatedAt">;

export function getSettings(): Promise<PlatformSettings> {
  return request<PlatformSettings>("/api/admin/settings", undefined, "Settings couldn't be loaded.");
}

export function updateSettings(payload: SettingsUpdate): Promise<PlatformSettings> {
  return request<PlatformSettings>("/api/admin/settings", jsonBody(payload, "PATCH"), "Settings weren't saved.");
}
