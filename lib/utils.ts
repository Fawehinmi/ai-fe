import { siteConfig } from "./site-config";

type ClassValue = string | false | null | undefined;

/** Joins class names, skipping empty values. */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}

/** "Ada Lovelace" -> "AL", falls back to the first letter of the email. */
export function getInitials(name?: string | null, email?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length > 0) {
    const first = parts[0][0] ?? "";
    const last = parts.length > 1 ? parts[parts.length - 1][0] ?? "" : "";
    return (first + last).toUpperCase();
  }
  const fromEmail = email?.trim()[0];
  return fromEmail ? fromEmail.toUpperCase() : "?";
}

/** Readable message from anything thrown. */
export function errorMessage(error: unknown, fallback = "Check your connection and try again."): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return fallback;
}

const moneyFormatter = new Intl.NumberFormat(siteConfig.currency.locale, {
  style: "currency",
  currency: siteConfig.currency.code,
  maximumFractionDigits: 0,
});

export function formatMoney(amount: number | null | undefined): string {
  return moneyFormatter.format(amount ?? 0);
}

/** Course price, or "Free" when there is no charge. */
export function formatPrice(amount: number | null | undefined): string {
  return amount && amount > 0 ? formatMoney(amount) : "Free";
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function formatDate(value: string | number | Date): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : dateFormatter.format(date);
}

/** plural(1, "lesson") -> "1 lesson", plural(3, "lesson") -> "3 lessons" */
export function plural(count: number, singular: string, pluralForm?: string): string {
  return `${count} ${count === 1 ? singular : pluralForm ?? `${singular}s`}`;
}

/** Id of a populated or unpopulated reference ({ _id } or a plain id string). */
export function refId(ref: unknown): string {
  if (typeof ref === "string") return ref;
  if (ref && typeof ref === "object" && "_id" in ref) return String((ref as { _id: unknown })._id);
  return "";
}

/** A string field from a populated reference, e.g. refField(course.levelId, "name"). */
export function refField(ref: unknown, field: string): string | undefined {
  if (ref && typeof ref === "object" && field in ref) {
    const value = (ref as Record<string, unknown>)[field];
    return typeof value === "string" ? value : undefined;
  }
  return undefined;
}
