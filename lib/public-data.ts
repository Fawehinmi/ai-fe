import "server-only";
import type { ProgrammeIntakes, PublicProgramme, PublicProgrammeSummary } from "@/lib/public-types";

const BACKEND_URL = (process.env.BACKEND_URL || "http://localhost:7000").replace(/\/$/, "");

/** Public data for server-rendered pages. Refreshed at most every minute. */
async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND_URL}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function getPublicProgrammes(): Promise<PublicProgrammeSummary[] | null> {
  return getJson<PublicProgrammeSummary[]>("/programmes");
}

export function getPublicProgramme(slug: string): Promise<PublicProgramme | null> {
  return getJson<PublicProgramme>(`/programmes/${encodeURIComponent(slug)}`);
}

export function getProgrammeIntakes(slug: string): Promise<ProgrammeIntakes | null> {
  return getJson<ProgrammeIntakes>(`/programmes/${encodeURIComponent(slug)}/intakes`);
}
