export const LESSON_TYPES: Record<string, string> = {
  video: "Video",
  text: "Reading",
  pdf: "PDF notes",
  slides: "Slides",
  coding: "Coding exercise",
  lab: "Practical",
  link: "External link",
  project: "Project brief",
  file: "File",
};

export function totalTime(minutes: number): string {
  if (!minutes) return "";
  if (minutes < 60) return `${minutes} minutes`;
  const hours = Math.round((minutes / 60) * 2) / 2;
  return `about ${hours} hour${hours === 1 ? "" : "s"}`;
}
