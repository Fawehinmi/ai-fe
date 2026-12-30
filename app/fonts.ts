import { Lexend, Literata } from "next/font/google";

/**
 * Fonts.
 * To change a typeface, import a different font from next/font/google and
 * keep the same `variable` name. Every page picks it up automatically.
 *
 * fontSans    - interface text and headings
 * fontReading - long-form lesson reading
 */
export const fontSans = Lexend({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-sans-family",
  display: "swap",
});

export const fontReading = Literata({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-reading-family",
  style: ["normal", "italic"],
  display: "swap",
});
