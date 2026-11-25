import type { ProgrammeIntakes, PublicProgramme } from "@/lib/public-types";
import { request } from "./http";

/** Public programme information for client components */
export function fetchPublicProgramme(slug: string): Promise<PublicProgramme> {
  return request<PublicProgramme>(`/api/public/programmes/${encodeURIComponent(slug)}`, undefined, "This programme couldn't be loaded.");
}

export function fetchProgrammeIntakes(slug: string): Promise<ProgrammeIntakes> {
  return request<ProgrammeIntakes>(
    `/api/public/programmes/${encodeURIComponent(slug)}/intakes`,
    undefined,
    "The programme's dates and prices couldn't be loaded."
  );
}
