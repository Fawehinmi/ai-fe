export interface PublicCourse {
  _id: string;
  title: string;
  description?: string;
  thumbnail?: string;
  price: number;
  programmeLevelId?: string | null;
  order: number;
}

export interface PublicProgrammeSummary {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  duration: string;
  certificateType: string;
  learningModes: string[];
  coverImage?: string;
  levelCount: number;
}

export interface PublicProgrammeLevel {
  _id: string;
  name: string;
  description: string;
  order: number;
  courses: PublicCourse[];
}

export interface PublicProgramme {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  duration: string;
  targetAudience: string;
  entryRequirements: string;
  learningOutcomes: string[];
  certificateType: string;
  learningModes: string[];
  coverImage?: string;
  levels: PublicProgrammeLevel[];
  otherCourses: PublicCourse[];
}

export interface IntakeCohort {
  _id: string;
  name: string;
  startDate: string;
  endDate?: string | null;
  applicationDeadline?: string | null;
  mode: string;
  venue?: string;
  price: number;
  instalmentCount: number;
  capacity?: number | null;
  placesLeft: number | null;
}

export interface ProgrammeIntakes {
  selfPaced: { open: boolean; price: number; accessMonths: number; renewalPrice: number };
  cohorts: IntakeCohort[];
}
