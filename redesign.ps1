# AI-BBI redesign - batch 1 of 8: design system foundation
# Run from your project root (the folder with package.json).
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root "package.json"))) { throw "Run this from your project root (the folder with package.json)." }
$utf8 = New-Object System.Text.UTF8Encoding $false
function Write-ProjectFile([string]$RelativePath, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($full)) | Out-Null
  [System.IO.File]::WriteAllText($full, ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  wrote $RelativePath"
}
Write-Host "Batch 1: design system foundation"

Write-ProjectFile "app/globals.css" @'
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

/* ------------------------------------------------------------------
   Design tokens
   Every colour in the app reads from these variables. Change a value
   here and it updates everywhere. The .dark block holds dark mode.
   ------------------------------------------------------------------ */

:root {
  color-scheme: light;

  /* Surfaces */
  --background: #f6f7f9;
  --surface: #ffffff;
  --muted: #eef0f4;
  --border: #e2e6ed;
  --border-strong: #c9cfda;

  /* Text */
  --foreground: #172033;
  --muted-foreground: #5a6478;
  --faint-foreground: #8a93a6;

  /* Brand: buttons, links, current item */
  --primary: #155eef;
  --primary-hover: #124fcb;
  --primary-foreground: #ffffff;
  --primary-soft: #e8effe;

  /* Mastered, completed, success */
  --success: #0b7a5a;
  --success-soft: #e3f4ee;

  /* Locked, needs attention */
  --warning: #9a5b00;
  --warning-soft: #fdf1dc;

  /* Destructive actions and errors */
  --danger: #d92d20;
  --danger-hover: #b42318;
  --danger-foreground: #ffffff;
  --danger-soft: #fdeceb;

  --ring: #155eef;
  --overlay: rgb(15 22 38 / 0.55);
}

.dark {
  color-scheme: dark;

  --background: #0f1626;
  --surface: #172033;
  --muted: #1e2940;
  --border: #27324a;
  --border-strong: #36435f;

  --foreground: #e8ecf3;
  --muted-foreground: #98a2b6;
  --faint-foreground: #687389;

  --primary: #5b8df7;
  --primary-hover: #7aa3f9;
  --primary-foreground: #0b1220;
  --primary-soft: #1c2b4d;

  --success: #3cc79b;
  --success-soft: #12352c;

  --warning: #e5a53d;
  --warning-soft: #3a2c12;

  --danger: #f26b5e;
  --danger-hover: #f58a80;
  --danger-foreground: #1a0a08;
  --danger-soft: #3d1c1c;

  --ring: #7aa3f9;
  --overlay: rgb(4 8 16 / 0.72);
}

/* Tokens as Tailwind classes: bg-surface, text-muted-foreground, border-border, bg-primary and so on */
@theme inline {
  --color-background: var(--background);
  --color-surface: var(--surface);
  --color-muted: var(--muted);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-foreground: var(--foreground);
  --color-muted-foreground: var(--muted-foreground);
  --color-faint-foreground: var(--faint-foreground);
  --color-primary: var(--primary);
  --color-primary-hover: var(--primary-hover);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary-soft: var(--primary-soft);
  --color-success: var(--success);
  --color-success-soft: var(--success-soft);
  --color-warning: var(--warning);
  --color-warning-soft: var(--warning-soft);
  --color-danger: var(--danger);
  --color-danger-hover: var(--danger-hover);
  --color-danger-foreground: var(--danger-foreground);
  --color-danger-soft: var(--danger-soft);
  --color-ring: var(--ring);

  /* Fonts are loaded in app/fonts.ts */
  --font-sans: var(--font-sans-family), ui-sans-serif, system-ui, sans-serif;
  --font-reading: var(--font-reading-family), Georgia, "Times New Roman", serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

/* Shape, type scale (1.25 ratio), shadows and motion */
@theme {
  --radius-sm: 0.375rem; /* badges, chips */
  --radius-md: 0.5rem; /* buttons, inputs */
  --radius-lg: 0.75rem; /* cards, panels */
  --radius-xl: 1rem; /* dialogs */

  --text-xs: 0.75rem;
  --text-xs--line-height: 1.125rem;
  --text-sm: 0.875rem;
  --text-sm--line-height: 1.375rem;
  --text-base: 1rem;
  --text-base--line-height: 1.625rem;
  --text-lg: 1.25rem;
  --text-lg--line-height: 1.75rem;
  --text-xl: 1.5625rem;
  --text-xl--line-height: 2rem;
  --text-2xl: 1.9375rem;
  --text-2xl--line-height: 2.375rem;
  --text-3xl: 2.4375rem;
  --text-3xl--line-height: 2.875rem;
  --text-4xl: 3.0625rem;
  --text-4xl--line-height: 3.5rem;

  --shadow-raised: 0 1px 2px 0 rgb(16 24 40 / 0.06);
  --shadow-overlay: 0 16px 40px -12px rgb(16 24 40 / 0.28), 0 4px 12px -4px rgb(16 24 40 / 0.08);

  --animate-fade-in: fade-in 160ms ease-out;
  --animate-dialog-in: dialog-in 200ms cubic-bezier(0.16, 1, 0.3, 1);
  --animate-sheet-right: sheet-right 240ms cubic-bezier(0.16, 1, 0.3, 1);
  --animate-sheet-left: sheet-left 240ms cubic-bezier(0.16, 1, 0.3, 1);
  --animate-shake: shake 320ms ease-in-out;
}

@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes dialog-in {
  from { opacity: 0; transform: translateY(8px) scale(0.98); }
  to { opacity: 1; transform: none; }
}
@keyframes sheet-right {
  from { transform: translateX(100%); }
  to { transform: none; }
}
@keyframes sheet-left {
  from { transform: translateX(-100%); }
  to { transform: none; }
}
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25%, 75% { transform: translateX(-5px); }
  50% { transform: translateX(5px); }
}

@layer base {
  *,
  ::before,
  ::after {
    border-color: var(--border);
  }

  html {
    -webkit-text-size-adjust: 100%;
    scrollbar-color: var(--border-strong) transparent;
  }

  html:has(dialog[open]) {
    overflow: hidden;
  }

  body {
    min-height: 100dvh;
    background-color: var(--background);
    color: var(--foreground);
    font-family: var(--font-sans-family), ui-sans-serif, system-ui, sans-serif;
    font-size: 1rem;
    line-height: 1.625;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  h1, h2, h3, h4 {
    text-wrap: balance;
  }

  p {
    text-wrap: pretty;
  }

  :focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }

  ::selection {
    background-color: var(--primary-soft);
    color: var(--foreground);
  }

  input[type="checkbox"],
  input[type="radio"] {
    accent-color: var(--primary);
  }

  select option {
    background-color: var(--surface);
    color: var(--foreground);
  }
}

/* Centered page column used by the landing page and app content */
@utility page-width {
  width: 100%;
  max-width: 72rem;
  margin-inline: auto;
  padding-inline: 1rem;
  @media (width >= 40rem) {
    padding-inline: 1.5rem;
  }
  @media (width >= 64rem) {
    padding-inline: 2rem;
  }
}

/* Scrollable panel with a thin, theme-coloured scrollbar */
@utility scroll-area {
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--border-strong) transparent;
}

/* Native dialogs: modals and drawers */
dialog::backdrop {
  background-color: rgb(15 22 38 / 0.55);
  background-color: var(--overlay, rgb(15 22 38 / 0.55));
}
dialog[open]::backdrop {
  animation: fade-in 160ms ease-out;
}

/* ------------------------------------------------------------------
   Lesson reading styles (markdown lessons rendered by MDViewer)
   ------------------------------------------------------------------ */
.lesson-content {
  max-width: 68ch;
  color: var(--foreground);
  font-family: var(--font-reading-family), Georgia, "Times New Roman", serif;
  font-size: 1.125rem;
  line-height: 1.75;
}

body .lesson-content .wmde-markdown {
  --color-fg-default: var(--foreground);
  --color-fg-muted: var(--muted-foreground);
  --color-canvas-default: transparent;
  --color-canvas-subtle: var(--muted);
  --color-border-default: var(--border);
  --color-border-muted: var(--border);
  --color-neutral-muted: var(--muted);
  --color-accent-fg: var(--primary);
  background-color: transparent;
  color: var(--foreground);
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
}

body .lesson-content :is(h1, h2, h3, h4) {
  margin: 2em 0 0.6em;
  padding: 0;
  border: 0;
  color: var(--foreground);
  font-family: var(--font-sans-family), ui-sans-serif, system-ui, sans-serif;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.01em;
}
body .lesson-content h1 { font-size: 1.5625rem; }
body .lesson-content h2 { font-size: 1.25rem; }
body .lesson-content :is(h3, h4) { font-size: 1.0625rem; }
body .lesson-content :is(h1, h2, h3, h4):first-child { margin-top: 0; }
body .lesson-content :is(h1, h2, h3, h4) .anchor { display: none; }
body .lesson-content :is(p, ul, ol, blockquote, pre, table) { margin: 0 0 1.15em; }
body .lesson-content :is(ul, ol) { padding-left: 1.4em; }
body .lesson-content ul { list-style: disc; }
body .lesson-content ol { list-style: decimal; }
body .lesson-content li + li { margin-top: 0.35em; }
body .lesson-content a { color: var(--primary); text-decoration: underline; text-underline-offset: 3px; }
body .lesson-content strong { font-weight: 600; }
body .lesson-content :not(pre) > code {
  padding: 0.15em 0.35em;
  border-radius: 0.25rem;
  background-color: var(--muted);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.85em;
}
body .lesson-content pre {
  overflow-x: auto;
  padding: 1rem 1.125rem;
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  background-color: var(--muted);
  font-size: 0.875rem;
  line-height: 1.6;
}
body .lesson-content pre code {
  padding: 0;
  background: none;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: inherit;
}
body .lesson-content blockquote {
  padding: 0 0 0 1rem;
  border-left: 3px solid var(--border-strong);
  color: var(--muted-foreground);
}
body .lesson-content img { max-width: 100%; border-radius: 0.5rem; }
body .lesson-content hr { height: 1px; margin: 2em 0; border: 0; background-color: var(--border); }
body .lesson-content table {
  display: block;
  overflow-x: auto;
  border-collapse: collapse;
  font-family: var(--font-sans-family), ui-sans-serif, system-ui, sans-serif;
  font-size: 0.9375rem;
}
body .lesson-content :is(th, td) { padding: 0.5rem 0.75rem; border: 1px solid var(--border); }
body .lesson-content th { background-color: var(--muted); font-weight: 600; }

/* Markdown editor (admin lesson editor) */
body .md-editor .w-md-editor {
  --md-editor-background-color: var(--surface);
  --md-editor-box-shadow-color: var(--border);
  --color-canvas-default: var(--surface);
  --color-canvas-subtle: var(--muted);
  --color-fg-default: var(--foreground);
  --color-border-default: var(--border);
  overflow: hidden;
  border-radius: 0.5rem;
  background-color: var(--surface);
  color: var(--foreground);
}
body .md-editor .w-md-editor-toolbar {
  border-bottom: 1px solid var(--border);
  background-color: var(--muted);
}

/* Respect the reduced-motion setting. Spinners opt back in with data-allow-motion. */
@media (prefers-reduced-motion: reduce) {
  *:not([data-allow-motion]),
  *::before,
  *::after,
  ::backdrop {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
'@

Write-ProjectFile "app/fonts.ts" @'
import { Instrument_Sans, Literata } from "next/font/google";

/**
 * Fonts.
 * To change a typeface, import a different font from next/font/google and
 * keep the same `variable` name. Every page picks it up automatically.
 *
 * fontSans    - interface text and headings
 * fontReading - long-form lesson reading
 */
export const fontSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans-family",
  display: "swap",
});

export const fontReading = Literata({
  subsets: ["latin"],
  variable: "--font-reading-family",
  style: ["normal", "italic"],
  display: "swap",
});
'@

Write-ProjectFile "app/layout.tsx" @'
import type { Metadata, Viewport } from "next";
import { fontReading, fontSans } from "./fonts";
import Providers from "./providers";
import { themeInitScript } from "@/components/theme/theme-script";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name}: ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7f9" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1626" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fontSans.variable} ${fontReading.variable}`} suppressHydrationWarning>
      <head>
        {/* Applies the saved theme before the first paint, so there is no flash */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
'@

Write-ProjectFile "app/providers.tsx" @'
"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { SystemThemeListener } from "@/components/theme/SystemThemeListener";
import { DialogsProvider } from "@/components/ui/Dialogs";
import { AppToaster } from "@/components/ui/Toaster";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <DialogsProvider>
        {children}
        <AppToaster />
      </DialogsProvider>
      <SystemThemeListener />
    </SessionProvider>
  );
}
'@

Write-ProjectFile "lib/site-config.ts" @'
/**
 * Site-wide settings. Change the brand name, contact email, learner count
 * or currency here and every page that shows them updates.
 */
export const siteConfig = {
  name: "AI-BBI",
  tagline: "Learn AI one skill at a time",
  description:
    "Prove what you already know, unlock the courses you're ready for, and learn AI lesson by lesson.",
  contactEmail: "hello@ai-bbi.com",
  learnerCount: "12,000+",
  referralRewardPercent: 10,
  currency: { code: "NGN", locale: "en-NG" },
} as const;
'@

Write-ProjectFile "lib/utils.ts" @'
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
'@

Write-ProjectFile "components/theme/theme-script.ts" @'
export const THEME_STORAGE_KEY = "ai-bbi-theme";

/**
 * Runs in <head> before the page paints. Uses the saved choice, or the
 * device setting on a first visit.
 */
export const themeInitScript = `(function(){try{var s=localStorage.getItem("${THEME_STORAGE_KEY}");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;
'@

Write-ProjectFile "components/theme/use-theme.ts" @'
import { useCallback, useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "./theme-script";

export type Theme = "light" | "dark";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function getSnapshot(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerSnapshot(): Theme {
  return "light";
}

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setTheme = useCallback((next: Theme) => {
    applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable in private browsing. The theme still applies.
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(getSnapshot() === "dark" ? "light" : "dark");
  }, [setTheme]);

  return { theme, setTheme, toggleTheme };
}
'@

Write-ProjectFile "components/theme/SystemThemeListener.tsx" @'
"use client";

import { useEffect } from "react";
import { THEME_STORAGE_KEY } from "./theme-script";
import { applyTheme } from "./use-theme";

/** Follows the device setting until the user picks a theme themselves. */
export function SystemThemeListener() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem(THEME_STORAGE_KEY)) return;
      } catch {
        // ignore
      }
      applyTheme(event.matches ? "dark" : "light");
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return null;
}
'@

Write-ProjectFile "components/theme/ThemeToggle.tsx" @'
"use client";

import { iconButtonClasses } from "@/components/ui/Button";
import { Moon, Sun } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { useTheme } from "./use-theme";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button type="button" onClick={toggleTheme} aria-label={label} title={label} className={cn(iconButtonClasses(), className)}>
      <Moon className="size-[18px] dark:hidden" />
      <Sun className="hidden size-[18px] dark:block" />
    </button>
  );
}
'@

Write-ProjectFile "components/ui/icons.tsx" @'
import type { ReactNode, SVGProps } from "react";

/**
 * One icon set for the whole app. 24px grid, 1.75 stroke.
 * Default size is 16px; size them with classes like "size-5".
 */
export type IconProps = SVGProps<SVGSVGElement>;

function createIcon(displayName: string, content: ReactNode) {
  function Icon({ className, strokeWidth = 1.75, ...props }: IconProps) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className={className ? `shrink-0 ${className}` : "shrink-0"}
        {...props}
      >
        {content}
      </svg>
    );
  }
  Icon.displayName = displayName;
  return Icon;
}

// Navigation and layout
export const Menu = createIcon("Menu", <path d="M4 6h16M4 12h16M4 18h16" />);
export const X = createIcon("X", <path d="M18 6 6 18M6 6l12 12" />);
export const ChevronDown = createIcon("ChevronDown", <path d="m6 9 6 6 6-6" />);
export const ChevronUp = createIcon("ChevronUp", <path d="m18 15-6-6-6 6" />);
export const ChevronLeft = createIcon("ChevronLeft", <path d="m15 18-6-6 6-6" />);
export const ChevronRight = createIcon("ChevronRight", <path d="m9 18 6-6-6-6" />);
export const ArrowLeft = createIcon("ArrowLeft", <path d="M19 12H5M12 19l-7-7 7-7" />);
export const ArrowRight = createIcon("ArrowRight", <path d="M5 12h14M12 5l7 7-7 7" />);
export const ExternalLink = createIcon("ExternalLink", <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />);
export const LayoutGrid = createIcon(
  "LayoutGrid",
  <>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </>
);
export const LogOut = createIcon("LogOut", <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />);

// Theme
export const Sun = createIcon(
  "Sun",
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </>
);
export const Moon = createIcon("Moon", <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />);

// Learning
export const BookOpen = createIcon("BookOpen", <path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" />);
export const Layers = createIcon(
  "Layers",
  <>
    <path d="m12 2 10 5-10 5L2 7l10-5Z" />
    <path d="m2 17 10 5 10-5M2 12l10 5 10-5" />
  </>
);
export const GraduationCap = createIcon(
  "GraduationCap",
  <>
    <path d="M22 10 12 5 2 10l10 5 10-5Z" />
    <path d="M6 12v5c3 3 9 3 12 0v-5" />
  </>
);
export const Target = createIcon(
  "Target",
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1" />
  </>
);
export const BarChart = createIcon("BarChart", <path d="M5 20v-5M12 20V10M19 20V4" />);
export const Route = createIcon(
  "Route",
  <>
    <circle cx="6" cy="19" r="3" />
    <circle cx="18" cy="5" r="3" />
    <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
  </>
);
export const Compass = createIcon(
  "Compass",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36z" />
  </>
);
export const ListChecks = createIcon("ListChecks", <path d="m3 7 2 2 4-4M3 17l2 2 4-4M13 6h8M13 12h8M13 18h8" />);
export const PlayCircle = createIcon(
  "PlayCircle",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m10 8.5 5 3.5-5 3.5z" />
  </>
);
export const FileText = createIcon(
  "FileText",
  <>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
  </>
);
export const Paperclip = createIcon(
  "Paperclip",
  <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
);
export const Award = createIcon(
  "Award",
  <>
    <circle cx="12" cy="8" r="6" />
    <path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11" />
  </>
);
export const Flag = createIcon("Flag", <path d="M4 22V4M4 4h13l-2 4 2 4H4" />);
export const Flame = createIcon(
  "Flame",
  <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
);
export const Clock = createIcon(
  "Clock",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </>
);
export const Calendar = createIcon(
  "Calendar",
  <>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </>
);

// Status
export const Check = createIcon("Check", <path d="M20 6 9 17l-5-5" />);
export const CheckCircle = createIcon(
  "CheckCircle",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12 2.5 2.5 4.5-5" />
  </>
);
export const XCircle = createIcon(
  "XCircle",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m15 9-6 6M9 9l6 6" />
  </>
);
export const AlertTriangle = createIcon(
  "AlertTriangle",
  <>
    <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
    <path d="M12 9v4M12 17h.01" />
  </>
);
export const AlertCircle = createIcon(
  "AlertCircle",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v4M12 16h.01" />
  </>
);
export const Info = createIcon(
  "Info",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 16v-4M12 8h.01" />
  </>
);
export const Lock = createIcon(
  "Lock",
  <>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </>
);
export const Unlock = createIcon(
  "Unlock",
  <>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 7.75-1.4" />
  </>
);
export const Star = createIcon("Star", <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />);
export const TrendingUp = createIcon("TrendingUp", <path d="m22 7-8.5 8.5-5-5L2 17M16 7h6v6" />);

// Actions
export const Search = createIcon(
  "Search",
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </>
);
export const Plus = createIcon("Plus", <path d="M12 5v14M5 12h14" />);
export const Pencil = createIcon(
  "Pencil",
  <>
    <path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    <path d="m15 5 4 4" />
  </>
);
export const Trash = createIcon("Trash", <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6" />);
export const Copy = createIcon(
  "Copy",
  <>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </>
);
export const Download = createIcon("Download", <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />);
export const Upload = createIcon("Upload", <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />);
export const RefreshCw = createIcon("RefreshCw", <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M3 21v-5h5" />);
export const Eye = createIcon(
  "Eye",
  <>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </>
);
export const EyeOff = createIcon(
  "EyeOff",
  <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a13.2 13.2 0 0 1-1.67 2.68M6.61 6.61A13.5 13.5 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.39-1.61M2 2l20 20" />
);
export const GripVertical = createIcon(
  "GripVertical",
  <g fill="currentColor" stroke="none">
    <circle cx="9" cy="6" r="1.5" />
    <circle cx="15" cy="6" r="1.5" />
    <circle cx="9" cy="12" r="1.5" />
    <circle cx="15" cy="12" r="1.5" />
    <circle cx="9" cy="18" r="1.5" />
    <circle cx="15" cy="18" r="1.5" />
  </g>
);
export const Sparkles = createIcon(
  "Sparkles",
  <>
    <path d="M12 3 13.9 8.1 19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
    <path d="M19 3v4M17 5h4M5 17v4M3 19h4" />
  </>
);

// People, money, communication
export const UserIcon = createIcon(
  "User",
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M20 21a8 8 0 0 0-16 0" />
  </>
);
export const Users = createIcon(
  "Users",
  <>
    <circle cx="9" cy="8" r="4" />
    <path d="M17 21a8 8 0 0 0-16 0M16 4.13a4 4 0 0 1 0 7.75M23 21a8 8 0 0 0-5-7.4" />
  </>
);
export const CreditCard = createIcon(
  "CreditCard",
  <>
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <path d="M2 10h20" />
  </>
);
export const Wallet = createIcon(
  "Wallet",
  <>
    <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" />
    <path d="M21 8h-5a3 3 0 0 0 0 6h5z" />
  </>
);
export const Gift = createIcon(
  "Gift",
  <>
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
  </>
);
export const Share = createIcon(
  "Share",
  <>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
  </>
);
export const LinkIcon = createIcon(
  "Link",
  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
);
export const Mail = createIcon(
  "Mail",
  <>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </>
);
export const ImageIcon = createIcon(
  "Image",
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21" />
  </>
);

export type IconComponent = typeof Check;
'@

Write-ProjectFile "components/ui/Spinner.tsx" @'
import { cn } from "@/lib/utils";

export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      data-allow-motion="true"
      viewBox="0 0 24 24"
      width={16}
      height={16}
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("shrink-0 animate-spin", className)}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** Centered loading state for a whole page or panel. */
export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted-foreground">
      <Spinner className="size-6 text-primary" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-md bg-muted", className)} />;
}
'@

Write-ProjectFile "components/ui/Button.tsx" @'
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "./Spinner";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "danger-ghost";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
  secondary: "border border-border bg-surface text-foreground hover:border-border-strong hover:bg-muted",
  ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
  danger: "bg-danger text-danger-foreground hover:bg-danger-hover",
  "danger-ghost": "text-danger hover:bg-danger-soft",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-base",
};

const iconSizes = { sm: "size-8", md: "size-10" } as const;

interface StyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function buttonClasses({ variant = "primary", size = "md", fullWidth = false }: StyleOptions = {}) {
  return cn(base, variants[variant], sizes[size], fullWidth && "w-full");
}

export function iconButtonClasses({ variant = "ghost", size = "md" }: { variant?: ButtonVariant; size?: "sm" | "md" } = {}) {
  return cn(base, variants[variant], iconSizes[size]);
}

type ButtonProps = ComponentProps<"button"> & StyleOptions & { loading?: boolean; icon?: ReactNode };

export function Button({ variant, size, fullWidth, loading = false, icon, children, className, disabled, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonClasses({ variant, size, fullWidth }), className)}
      {...props}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & StyleOptions & { icon?: ReactNode };

export function ButtonLink({ variant, size, fullWidth, icon, children, className, ...props }: ButtonLinkProps) {
  return (
    <Link className={cn(buttonClasses({ variant, size, fullWidth }), className)} {...props}>
      {icon}
      {children}
    </Link>
  );
}

type IconButtonProps = Omit<ComponentProps<"button">, "children"> & {
  label: string;
  icon: ReactNode;
  variant?: ButtonVariant;
  size?: "sm" | "md";
  loading?: boolean;
};

export function IconButton({ label, icon, variant, size, loading = false, className, disabled, type = "button", ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      disabled={disabled || loading}
      className={cn(iconButtonClasses({ variant, size }), className)}
      {...props}
    >
      {loading ? <Spinner /> : icon}
    </button>
  );
}
'@

Write-ProjectFile "components/ui/form.tsx" @'
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "./icons";

type ControlSize = "sm" | "md" | "lg";

const controlBase =
  "w-full rounded-md border border-border bg-surface text-foreground placeholder:text-faint-foreground transition-colors hover:border-border-strong focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger";

const heights: Record<ControlSize, string> = {
  sm: "h-8 text-sm",
  md: "h-10 text-sm",
  lg: "h-12 text-base",
};

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("text-sm font-medium text-foreground", className)} {...props} />;
}

interface FieldProps {
  label?: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  error?: ReactNode;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}

/** Label + control + hint or error, with consistent spacing. */
export function Field({ label, htmlFor, hint, error, optional, className, children }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <Label htmlFor={htmlFor}>
          {label}
          {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
        </Label>
      )}
      {children}
      {error ? (
        <p className="text-sm text-danger">{error}</p>
      ) : hint ? (
        <p className="text-sm text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

type InputProps = Omit<ComponentProps<"input">, "size"> & { icon?: ReactNode; size?: ControlSize };

const inputPadding: Record<ControlSize, { plain: string; withIcon: string; icon: string }> = {
  sm: { plain: "px-2.5", withIcon: "pl-8 pr-2.5", icon: "left-2.5" },
  md: { plain: "px-3", withIcon: "pl-9 pr-3", icon: "left-3" },
  lg: { plain: "px-3.5", withIcon: "pl-11 pr-3.5", icon: "left-3.5" },
};

export function Input({ icon, size = "md", className, ...props }: InputProps) {
  const padding = inputPadding[size];
  const input = <input className={cn(controlBase, heights[size], icon ? padding.withIcon : padding.plain, className)} {...props} />;
  if (!icon) return input;
  return (
    <div className="relative">
      <span className={cn("pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground", padding.icon)}>{icon}</span>
      {input}
    </div>
  );
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(controlBase, "min-h-24 resize-y px-3 py-2.5 text-sm leading-relaxed", className)} {...props} />;
}

type SelectProps = Omit<ComponentProps<"select">, "size"> & { size?: ControlSize; wrapperClassName?: string };

const selectPadding: Record<ControlSize, string> = { sm: "pl-2.5 pr-8", md: "pl-3 pr-9", lg: "pl-3.5 pr-10" };

export function Select({ size = "md", className, wrapperClassName, children, ...props }: SelectProps) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      <select className={cn(controlBase, heights[size], selectPadding[size], "cursor-pointer appearance-none", className)} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

type CheckboxFieldProps = Omit<ComponentProps<"input">, "type"> & { label: ReactNode; description?: ReactNode };

/** A checkbox with a label and optional description, inside a bordered box. */
export function CheckboxField({ label, description, className, ...props }: CheckboxFieldProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-md border border-border bg-surface p-3 transition-colors hover:border-border-strong has-checked:border-primary has-checked:bg-primary-soft",
        className
      )}
    >
      <input type="checkbox" className="mt-1 size-4 shrink-0 cursor-pointer" {...props} />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium text-foreground">{label}</span>
        {description && <span className="text-sm text-muted-foreground">{description}</span>}
      </span>
    </label>
  );
}

type SwitchProps = Omit<ComponentProps<"button">, "onChange" | "children"> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function Switch({ checked, onCheckedChange, className, disabled, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-primary" : "bg-border-strong",
        className
      )}
      {...props}
    >
      <span className={cn("inline-block size-4 rounded-full bg-white shadow-raised transition-transform", checked ? "translate-x-5" : "translate-x-1")} />
    </button>
  );
}
'@

Write-ProjectFile "components/ui/Segmented.tsx" @'
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SegmentOption<T extends string> {
  value: T;
  label: ReactNode;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: readonly SegmentOption<T>[];
  label: string;
  className?: string;
}

/** Pick one of a few options, e.g. question type. */
export function SegmentedControl<T extends string>({ value, onChange, options, label, className }: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn("inline-flex rounded-md border border-border bg-muted p-1", className)}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-8 rounded-[0.3rem] px-3 text-sm font-medium transition-colors",
              active ? "bg-surface text-foreground shadow-raised" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

type ChipProps = ComponentProps<"button"> & { selected?: boolean; count?: number };

/** Toggleable pill for filters and multi-select lists. */
export function Chip({ selected = false, count, className, children, type = "button", ...props }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors",
        selected
          ? "border-primary bg-primary-soft text-primary"
          : "border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-foreground",
        className
      )}
      {...props}
    >
      {children}
      {count !== undefined && <span className="tabular-nums opacity-75">{count}</span>}
    </button>
  );
}
'@

Write-ProjectFile "components/ui/Card.tsx" @'
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Padding = "none" | "sm" | "md" | "lg";

const paddings: Record<Padding, string> = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export function Card({ padding = "md", className, ...props }: ComponentProps<"div"> & { padding?: Padding }) {
  return <div className={cn("rounded-lg border border-border bg-surface", paddings[padding], className)} {...props} />;
}

interface CardHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  titleAs?: "h2" | "h3";
  className?: string;
}

export function CardHeader({ title, description, action, titleAs = "h2", className }: CardHeaderProps) {
  const Title = titleAs;
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <Title className="text-base font-semibold text-foreground">{title}</Title>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

type StatTone = "default" | "primary" | "success" | "warning" | "danger";

const statTones: Record<StatTone, string> = {
  default: "text-foreground",
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

interface StatProps {
  label: ReactNode;
  value: ReactNode;
  icon?: ReactNode;
  hint?: ReactNode;
  tone?: StatTone;
  className?: string;
}

/** A single number with a label, e.g. total revenue. */
export function Stat({ label, value, icon, hint, tone = "default", className }: StatProps) {
  return (
    <Card padding="sm" className={className}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{label}</span>
        {icon && <span className="text-muted-foreground">{icon}</span>}
      </div>
      <p className={cn("mt-2 text-xl font-semibold tabular-nums", statTones[tone])}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}
'@

Write-ProjectFile "components/ui/Badge.tsx" @'
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-muted text-muted-foreground",
  primary: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

interface BadgeProps {
  tone?: BadgeTone;
  icon?: ReactNode;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "neutral", icon, dot = false, children, className }: BadgeProps) {
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm px-2 text-xs font-medium", tones[tone], className)}>
      {dot && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
      {icon}
      {children}
    </span>
  );
}
'@

Write-ProjectFile "components/ui/Alert.tsx" @'
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AlertCircle, AlertTriangle, CheckCircle, Info, type IconComponent } from "./icons";

type AlertTone = "info" | "success" | "warning" | "danger";

const styles: Record<AlertTone, { box: string; icon: string; Icon: IconComponent }> = {
  info: { box: "border-primary/25 bg-primary-soft", icon: "text-primary", Icon: Info },
  success: { box: "border-success/25 bg-success-soft", icon: "text-success", Icon: CheckCircle },
  warning: { box: "border-warning/30 bg-warning-soft", icon: "text-warning", Icon: AlertTriangle },
  danger: { box: "border-danger/25 bg-danger-soft", icon: "text-danger", Icon: AlertCircle },
};

interface AlertProps {
  tone?: AlertTone;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}

/** Inline notice: form errors, locked courses, helpful context. */
export function Alert({ tone = "info", title, children, action, className }: AlertProps) {
  const style = styles[tone];
  const Icon = style.Icon;
  return (
    <div role={tone === "danger" ? "alert" : undefined} className={cn("flex gap-3 rounded-md border p-4 text-sm text-foreground", style.box, className)}>
      <Icon className={cn("mt-0.5 size-[18px]", style.icon)} />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn("text-muted-foreground", title ? "mt-1" : undefined)}>{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
}
'@

Write-ProjectFile "components/ui/Progress.tsx" @'
import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number;
  tone?: "primary" | "success";
  size?: "sm" | "md";
  label?: string;
  className?: string;
}

export function Progress({ value, tone = "primary", size = "sm", label, className }: ProgressProps) {
  const percent = Math.max(0, Math.min(100, Math.round(value || 0)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn("w-full overflow-hidden rounded-full bg-muted", size === "sm" ? "h-1.5" : "h-2.5", className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", tone === "success" ? "bg-success" : "bg-primary")}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
'@

Write-ProjectFile "components/ui/Avatar.tsx" @'
import { cn, getInitials } from "@/lib/utils";

const sizes = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-lg",
} as const;

interface AvatarProps {
  name?: string | null;
  email?: string | null;
  size?: keyof typeof sizes;
  className?: string;
}

export function Avatar({ name, email, size = "md", className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-grid shrink-0 select-none place-items-center rounded-full bg-primary-soft font-semibold text-primary", sizes[size], className)}
    >
      {getInitials(name, email)}
    </span>
  );
}
'@

Write-ProjectFile "components/ui/States.tsx" @'
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { AlertTriangle, RefreshCw } from "./icons";

interface EmptyStateProps {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  bordered?: boolean;
  className?: string;
}

/** Shown when there is nothing to list yet. Always tells the user what to do next. */
export function EmptyState({ icon, title, description, action, bordered = false, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-12 text-center", bordered && "rounded-lg border border-dashed border-border-strong", className)}>
      {icon && <div className="mb-4 grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">{icon}</div>}
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  title?: ReactNode;
  description?: ReactNode;
  onRetry?: () => void;
  className?: string;
}

/** Shown in place of content that failed to load. */
export function ErrorState({
  title = "This page didn't load",
  description = "Check your connection and try again.",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div role="alert" className={cn("flex flex-col items-center px-6 py-12 text-center", className)}>
      <div className="mb-4 grid size-12 place-items-center rounded-full bg-danger-soft text-danger">
        <AlertTriangle className="size-5" />
      </div>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {onRetry && (
        <Button variant="secondary" className="mt-5" icon={<RefreshCw />} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
'@

Write-ProjectFile "components/ui/PageHeader.tsx" @'
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft } from "./icons";

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: { href: string; label: string };
  meta?: ReactNode;
  className?: string;
}

export function PageHeader({ title, description, actions, back, meta, className }: PageHeaderProps) {
  return (
    <header className={cn("mb-8", className)}>
      {back && (
        <Link
          href={back.href}
          className="mb-4 inline-flex items-center gap-1 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft />
          {back.label}
        </Link>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
          {description && <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p>}
          {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
'@

Write-ProjectFile "components/ui/Table.tsx" @'
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Tables become stacked rows on phones. Give each TD a `label` and it
 * shows as "Label ... value" below 768px.
 */
export function Table({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-lg border border-border bg-surface", className)}>
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return <thead className="hidden border-b border-border bg-muted md:table-header-group">{children}</thead>;
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-border">{children}</tbody>;
}

export function TH({ children, align = "left", className }: { children?: ReactNode; align?: "left" | "right"; className?: string }) {
  return (
    <th scope="col" className={cn("px-4 py-3 text-xs font-medium text-muted-foreground", align === "right" ? "text-right" : "text-left", className)}>
      {children}
    </th>
  );
}

export function TR({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={cn("block px-4 py-3 transition-colors md:table-row md:p-0 md:hover:bg-muted/50", className)} {...props} />;
}

type TDProps = ComponentProps<"td"> & { label?: string; align?: "left" | "right" };

export function TD({ label, align = "left", className, children, ...props }: TDProps) {
  return (
    <td
      data-label={label}
      className={cn(
        "md:table-cell md:px-4 md:py-3 md:align-middle",
        label
          ? "flex items-center justify-between gap-4 py-1 before:shrink-0 before:text-xs before:font-medium before:text-muted-foreground before:content-[attr(data-label)] md:before:content-none"
          : "block py-1",
        align === "right" && "md:text-right",
        className
      )}
      {...props}
    >
      {children}
    </td>
  );
}
'@

Write-ProjectFile "components/ui/Dialog.tsx" @'
"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { IconButton } from "./Button";
import { X } from "./icons";

type DialogSize = "sm" | "md" | "lg" | "xl";
type Placement = "center" | "right" | "left";

const sizeClasses: Record<DialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: DialogSize;
  /** "right" and "left" open as a full-height drawer */
  placement?: Placement;
  /** Set false while saving so Esc and clicking outside don't close it */
  dismissible?: boolean;
  bodyClassName?: string;
}

/**
 * The single modal used across the app. Built on the native <dialog>
 * element: focus is trapped, Esc closes it, focus returns afterwards.
 * Add data-autofocus to the element that should receive focus first.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  placement = "center",
  dismissible = true,
  bodyClassName,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      element.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  let placementClass: string;
  if (placement === "right") {
    placementClass = cn("my-0 ml-auto mr-0 h-dvh max-h-none w-full border-l border-border open:animate-sheet-right", sizeClasses[size]);
  } else if (placement === "left") {
    placementClass = "my-0 ml-0 mr-auto h-dvh max-h-none w-[min(18rem,85vw)] max-w-none border-r border-border open:animate-sheet-left";
  } else {
    placementClass = cn(
      "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-xl border border-border shadow-overlay open:animate-dialog-in",
      sizeClasses[size]
    );
  }

  const showHeader = Boolean(title) || dismissible;

  return (
    <dialog
      ref={ref}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && dismissible) onClose();
      }}
      className={cn("bg-surface p-0 text-foreground open:flex open:flex-col", placementClass)}
    >
      {open && (
        <>
          {showHeader && (
            <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6">
              <div className="min-w-0">
                {title && (
                  <h2 id={titleId} className="text-lg font-semibold text-foreground">
                    {title}
                  </h2>
                )}
                {description && (
                  <div id={descriptionId} className="mt-1 text-sm text-muted-foreground">
                    {description}
                  </div>
                )}
              </div>
              {dismissible && <IconButton label="Close" icon={<X className="size-[18px]" />} size="sm" onClick={onClose} className="-mr-2 -mt-1" />}
            </div>
          )}
          {children ? <div className={cn("min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6", bodyClassName)}>{children}</div> : <div className="pb-2" />}
          {footer && <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-5 py-4 sm:px-6">{footer}</div>}
        </>
      )}
    </dialog>
  );
}
'@

Write-ProjectFile "components/ui/Dialogs.tsx" @'
"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { errorMessage } from "@/lib/utils";
import { Button } from "./Button";
import { Dialog } from "./Dialog";
import { AlertTriangle } from "./icons";

export interface ConfirmOptions {
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
}

export interface ErrorDialogOptions {
  /** What failed, e.g. "Couldn't delete the course" */
  title?: string;
  /** What to do about it. Falls back to the error's own message. */
  message?: ReactNode;
  error?: unknown;
  actionLabel?: string;
  onAction?: () => void;
}

interface DialogsContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  showError: (options: ErrorDialogOptions) => void;
}

const DialogsContext = createContext<DialogsContextValue | null>(null);

/**
 * Standard confirmation and error modals.
 *   const confirm = useConfirm();
 *   if (await confirm({ title: "Delete course?", tone: "danger", confirmLabel: "Delete" })) { ... }
 *
 *   const showError = useErrorDialog();
 *   showError({ title: "Couldn't save the lesson", error });
 */
export function DialogsProvider({ children }: { children: ReactNode }) {
  const [confirmOptions, setConfirmOptions] = useState<ConfirmOptions | null>(null);
  const [errorOptions, setErrorOptions] = useState<ErrorDialogOptions | null>(null);
  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => {
    resolveRef.current?.(false);
    setConfirmOptions(options);
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  const settle = useCallback((value: boolean) => {
    resolveRef.current?.(value);
    resolveRef.current = null;
    setConfirmOptions(null);
  }, []);

  const showError = useCallback((options: ErrorDialogOptions) => setErrorOptions(options), []);
  const closeError = useCallback(() => setErrorOptions(null), []);

  const value = useMemo(() => ({ confirm, showError }), [confirm, showError]);
  const isDanger = confirmOptions?.tone === "danger";
  const errorAction = errorOptions?.onAction;

  return (
    <DialogsContext.Provider value={value}>
      {children}

      <Dialog
        open={confirmOptions !== null}
        onClose={() => settle(false)}
        size="sm"
        title={confirmOptions?.title}
        footer={
          <>
            <Button variant="secondary" onClick={() => settle(false)} data-autofocus={isDanger ? "" : undefined}>
              {confirmOptions?.cancelLabel ?? "Cancel"}
            </Button>
            <Button variant={isDanger ? "danger" : "primary"} onClick={() => settle(true)} data-autofocus={isDanger ? undefined : ""}>
              {confirmOptions?.confirmLabel ?? "Confirm"}
            </Button>
          </>
        }
      >
        {confirmOptions?.description ? <div className="text-sm text-muted-foreground">{confirmOptions.description}</div> : null}
      </Dialog>

      <Dialog
        open={errorOptions !== null}
        onClose={closeError}
        size="sm"
        title={errorOptions?.title ?? "That didn't work"}
        footer={
          errorAction ? (
            <>
              <Button variant="secondary" onClick={closeError}>
                Close
              </Button>
              <Button
                data-autofocus=""
                onClick={() => {
                  closeError();
                  errorAction();
                }}
              >
                {errorOptions?.actionLabel ?? "Try again"}
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={closeError} data-autofocus="">
              Close
            </Button>
          )
        }
      >
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-danger-soft text-danger">
            <AlertTriangle className="size-[18px]" />
          </span>
          <div className="pt-1.5 text-sm text-muted-foreground">{errorOptions?.message ?? errorMessage(errorOptions?.error)}</div>
        </div>
      </Dialog>
    </DialogsContext.Provider>
  );
}

function useDialogs() {
  const context = useContext(DialogsContext);
  if (!context) throw new Error("useConfirm and useErrorDialog must be used inside DialogsProvider.");
  return context;
}

export function useConfirm() {
  return useDialogs().confirm;
}

export function useErrorDialog() {
  return useDialogs().showError;
}
'@

Write-ProjectFile "components/ui/Toaster.tsx" @'
"use client";

import type { CSSProperties } from "react";
import { Toaster } from "sonner";
import { useTheme } from "@/components/theme/use-theme";

/** Success messages only. Failures use the error modal from useErrorDialog. */
export function AppToaster() {
  const { theme } = useTheme();
  return (
    <Toaster
      theme={theme}
      position="bottom-right"
      style={
        {
          "--normal-bg": "var(--surface)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "0.5rem",
          fontFamily: "var(--font-sans-family), ui-sans-serif, system-ui, sans-serif",
        } as CSSProperties
      }
    />
  );
}
'@

Write-ProjectFile "components/ui/Logo.tsx" @'
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/** The B mark. Used everywhere the brand appears. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  const glyph = Math.round(size * 0.5);
  return (
    <span
      aria-hidden="true"
      className={cn("inline-grid shrink-0 place-items-center rounded-md bg-primary text-primary-foreground", className)}
      style={{ width: size, height: size }}
    >
      <svg width={glyph} height={glyph} viewBox="0 0 18 18" fill="currentColor">
        <rect x="2" y="2" width="10" height="6" rx="2" />
        <rect x="2" y="10" width="14" height="6" rx="2" opacity="0.75" />
      </svg>
    </span>
  );
}

export function Logo({ href = "/", size = 32, className }: { href?: string; size?: number; className?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 rounded-md", className)}>
      <LogoMark size={size} />
      <span className="text-lg font-semibold tracking-tight text-foreground">{siteConfig.name}</span>
    </Link>
  );
}
'@

Write-ProjectFile "components/ui/PathSteps.tsx" @'
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Check, Flag, Lock } from "./icons";

/**
 * The skill path: connected nodes that show progress through skills,
 * prerequisite courses or lessons. The signature element of the design.
 */
export type PathStepStatus = "done" | "current" | "upcoming" | "locked" | "goal";

const statusLabels: Record<PathStepStatus, string> = {
  done: "Completed",
  current: "In progress",
  upcoming: "Not started",
  locked: "Locked",
  goal: "Goal",
};

const nodeStyles: Record<PathStepStatus, string> = {
  done: "bg-success text-surface",
  current: "border-2 border-primary bg-surface",
  upcoming: "border-2 border-border-strong bg-surface",
  locked: "border border-warning/40 bg-warning-soft text-warning",
  goal: "bg-primary text-primary-foreground",
};

export function PathSteps({ children, label, className }: { children: ReactNode; label?: string; className?: string }) {
  return (
    <ol aria-label={label} className={cn("relative", className)}>
      {children}
    </ol>
  );
}

interface PathStepProps {
  status: PathStepStatus;
  children: ReactNode;
  size?: "sm" | "md";
  className?: string;
}

export function PathStep({ status, children, size = "md", className }: PathStepProps) {
  const small = size === "sm";
  return (
    <li
      className={cn(
        "relative last:pb-0 not-last:after:absolute not-last:after:bottom-1 not-last:after:w-0.5 not-last:after:rounded-full",
        small ? "pb-4 pl-8 not-last:after:left-[9px] not-last:after:top-6" : "pb-6 pl-10 not-last:after:left-[11px] not-last:after:top-7",
        status === "done" ? "not-last:after:bg-success" : "not-last:after:bg-border-strong",
        className
      )}
    >
      <span className={cn("absolute left-0 top-0 grid place-items-center rounded-full", small ? "size-5" : "size-6", nodeStyles[status])}>
        {status === "done" && <Check className={small ? "size-3" : "size-3.5"} strokeWidth={3} />}
        {status === "current" && <span className={cn("rounded-full bg-primary", small ? "size-1.5" : "size-2")} />}
        {status === "locked" && <Lock className={small ? "size-2.5" : "size-3"} strokeWidth={2.25} />}
        {status === "goal" && <Flag className={small ? "size-2.5" : "size-3"} strokeWidth={2.25} />}
        <span className="sr-only">{statusLabels[status]}</span>
      </span>
      <div className={small ? "min-h-5" : "min-h-6"}>{children}</div>
    </li>
  );
}
'@

Write-ProjectFile "components/ui/index.ts" @'
export { Alert } from "./Alert";
export { Avatar } from "./Avatar";
export { Badge, type BadgeTone } from "./Badge";
export { Button, ButtonLink, IconButton, buttonClasses, iconButtonClasses } from "./Button";
export { Card, CardHeader, Stat } from "./Card";
export { Dialog } from "./Dialog";
export { DialogsProvider, useConfirm, useErrorDialog } from "./Dialogs";
export { CheckboxField, Field, Input, Label, Select, Switch, Textarea } from "./form";
export { Logo, LogoMark } from "./Logo";
export { PageHeader } from "./PageHeader";
export { PathStep, PathSteps, type PathStepStatus } from "./PathSteps";
export { Progress } from "./Progress";
export { Chip, SegmentedControl } from "./Segmented";
export { PageLoader, Skeleton, Spinner } from "./Spinner";
export { EmptyState, ErrorState } from "./States";
export { Table, TBody, TD, TH, THead, TR } from "./Table";
'@

Write-Host ""
Write-Host "Batch 1 done. Next: batch 2 (app shells, route protection, streaks)."

# AI-BBI redesign - batch 2 of 8: app shells, route protection, admin overview, streaks
# (The setup lines below repeat from batch 1 so each batch also works on its own.)
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root "package.json"))) { throw "Run this from your project root (the folder with package.json)." }
$utf8 = New-Object System.Text.UTF8Encoding $false
function Write-ProjectFile([string]$RelativePath, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($full)) | Out-Null
  [System.IO.File]::WriteAllText($full, ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  wrote $RelativePath"
}
Write-Host "Batch 2: app shells, route protection, admin overview, streaks"

Write-ProjectFile "components/ui/Dialog.tsx" @'
"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { IconButton } from "./Button";
import { X } from "./icons";

type DialogSize = "sm" | "md" | "lg" | "xl";
type Placement = "center" | "right" | "left";

const sizeClasses: Record<DialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: DialogSize;
  /** "right" and "left" open as a full-height drawer */
  placement?: Placement;
  /** Set false while saving so Esc and clicking outside don't close it */
  dismissible?: boolean;
  /** Set false to let the content control its own padding */
  padded?: boolean;
  bodyClassName?: string;
}

/**
 * The single modal used across the app. Built on the native <dialog>
 * element: focus is trapped, Esc closes it, focus returns afterwards.
 * Add data-autofocus to the element that should receive focus first.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  placement = "center",
  dismissible = true,
  padded = true,
  bodyClassName,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      element.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  let placementClass: string;
  if (placement === "right") {
    placementClass = cn("my-0 ml-auto mr-0 h-dvh max-h-none w-full border-l border-border open:animate-sheet-right", sizeClasses[size]);
  } else if (placement === "left") {
    placementClass = "my-0 ml-0 mr-auto h-dvh max-h-none w-[min(18rem,85vw)] max-w-none border-r border-border open:animate-sheet-left";
  } else {
    placementClass = cn(
      "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-xl border border-border shadow-overlay open:animate-dialog-in",
      sizeClasses[size]
    );
  }

  const showHeader = Boolean(title) || dismissible;

  return (
    <dialog
      ref={ref}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && dismissible) onClose();
      }}
      className={cn("bg-surface p-0 text-foreground open:flex open:flex-col", placementClass)}
    >
      {open && (
        <>
          {showHeader && (
            <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6">
              <div className="min-w-0">
                {title && (
                  <h2 id={titleId} className="text-lg font-semibold text-foreground">
                    {title}
                  </h2>
                )}
                {description && (
                  <div id={descriptionId} className="mt-1 text-sm text-muted-foreground">
                    {description}
                  </div>
                )}
              </div>
              {dismissible && <IconButton label="Close" icon={<X className="size-[18px]" />} size="sm" onClick={onClose} className="-mr-2 -mt-1" />}
            </div>
          )}
          {children ? (
            <div className={cn("min-h-0 flex-1 overflow-y-auto", padded && "px-5 py-5 sm:px-6", bodyClassName)}>{children}</div>
          ) : (
            <div className="pb-2" />
          )}
          {footer && <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-5 py-4 sm:px-6">{footer}</div>}
        </>
      )}
    </dialog>
  );
}
'@

Write-ProjectFile "lib/routes.ts" @'
/** Where each kind of user lands after signing in. */
export function homePathFor(user?: { role?: string | null; onboardingCompleted?: boolean | null } | null): string {
  if (user?.role === "ADMIN") return "/admin";
  if (user?.onboardingCompleted === false) return "/onboarding";
  return "/dashboard";
}

/** Only same-site paths are allowed as a post sign-in destination. */
export function safeCallbackUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  if (value.startsWith("/signin") || value.startsWith("/signup") || value.startsWith("/api")) return null;
  return value;
}
'@

Write-ProjectFile "lib/api/payments.ts" @'
export interface AdminPayment {
  _id: string;
  userId: { _id: string; email?: string; firstName?: string; lastName?: string; name?: string } | string;
  courseId: { _id: string; title?: string; thumbnail?: string } | string;
  type: string;
  reference: string;
  amount: number;
  status: string;
  createdAt: string;
}

export async function getAllPayments(): Promise<AdminPayment[]> {
  const res = await fetch("/api/admin/payments");
  if (!res.ok) throw new Error("Payments couldn't be loaded. Check your connection and try again.");
  return res.json();
}
'@

Write-ProjectFile "middleware.ts" @'
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { homePathFor } from "@/lib/routes";

const SIGNED_IN_ONLY = ["/dashboard", "/courses", "/learn", "/payments", "/profile", "/onboarding", "/welcome"];
const AUTH_PAGES = ["/signin", "/signup"];

function startsWithAny(pathname: string, prefixes: string[]) {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const session = req.auth;
  const isAdminRoute = startsWithAny(pathname, ["/admin"]);

  // Signed out: protected pages send you to sign in, then back to where you were.
  if (!session) {
    if (isAdminRoute || startsWithAny(pathname, SIGNED_IN_ONLY)) {
      const signInUrl = new URL("/signin", req.nextUrl);
      signInUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
      return NextResponse.redirect(signInUrl);
    }
    return NextResponse.next();
  }

  // Signed in: skip the sign-in pages.
  if (startsWithAny(pathname, AUTH_PAGES)) {
    return NextResponse.redirect(new URL(homePathFor(session), req.nextUrl));
  }

  // Admin area is for admins only.
  if (isAdminRoute && session.role !== "ADMIN") {
    return NextResponse.redirect(new URL(homePathFor(session), req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  // Everything except API routes, Next.js internals and static files.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
'@

Write-ProjectFile "app/welcome/page.tsx" @'
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { homePathFor } from "@/lib/routes";

/**
 * Google and GitHub sign-in land here, then each person is sent to the
 * right place: admins to admin, new learners to onboarding, everyone else
 * to their dashboard.
 */
export default async function WelcomePage() {
  const session = await auth();
  if (!session) redirect("/signin");
  redirect(homePathFor(session));
}
'@

Write-ProjectFile "components/layout/AppShell.tsx" @'
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useState, type ReactNode } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { LogOut, Menu, type IconComponent } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  icon: IconComponent;
  /** Only highlight on this exact path */
  exact?: boolean;
  /** Other path prefixes that should highlight this item */
  matches?: string[];
}

interface AppShellProps {
  nav: NavItem[];
  homeHref: string;
  /** Small label next to the logo, e.g. "Admin" */
  areaLabel?: string;
  /** Where the avatar in the top bar links to */
  accountHref?: string;
  /** Extra controls in the top bar, e.g. the streak badge */
  topbarExtra?: ReactNode;
  /** Paths whose pages manage their own width and padding */
  fullBleedPaths?: string[];
  children: ReactNode;
}

function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return [item.href, ...(item.matches ?? [])].some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/**
 * Shared layout for the student portal and the admin panel.
 * Sidebar on large screens, top bar with a slide-out menu on smaller ones.
 */
export function AppShell({ nav, homeHref, areaLabel, accountHref, topbarExtra, fullBleedPaths = [], children }: AppShellProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  // The menu remembers which page it was opened on, so it closes itself after navigating.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === pathname;

  const name = session?.user?.name ?? null;
  const email = session?.user?.email ?? null;
  const fullBleed = fullBleedPaths.some((prefix) => pathname.startsWith(prefix));

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-overlay"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-border px-5">
          <Logo href={homeHref} size={28} />
          {areaLabel && <Badge tone="primary">{areaLabel}</Badge>}
        </div>
        <div className="scroll-area min-h-0 flex-1">
          <SidebarNav nav={nav} pathname={pathname} />
        </div>
        <SidebarAccount name={name} email={email} />
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-surface px-4 sm:px-6">
          <IconButton label="Open menu" icon={<Menu className="size-5" />} onClick={() => setMenuOpenOn(pathname)} className="-ml-2 lg:hidden" />
          <Logo href={homeHref} size={28} className="lg:hidden" />
          <div className="ml-auto flex items-center gap-2">
            {topbarExtra}
            <ThemeToggle />
            {accountHref && (
              <Link href={accountHref} aria-label="Your profile" title="Your profile" className="rounded-full">
                <Avatar name={name} email={email} size="sm" />
              </Link>
            )}
          </div>
        </header>

        <main id="main-content" className="flex min-h-0 flex-1 flex-col">
          {fullBleed ? children : <div className="page-width py-8 sm:py-10">{children}</div>}
        </main>
      </div>

      <Dialog
        open={menuOpen}
        onClose={() => setMenuOpenOn(null)}
        placement="left"
        padded={false}
        title={
          <span className="flex items-center gap-2">
            <Logo href={homeHref} size={28} />
            {areaLabel && <Badge tone="primary">{areaLabel}</Badge>}
          </span>
        }
      >
        <div className="flex min-h-full flex-col">
          <SidebarNav nav={nav} pathname={pathname} />
          <div className="mt-auto">
            <SidebarAccount name={name} email={email} />
          </div>
        </div>
      </Dialog>
    </div>
  );
}

function SidebarNav({ nav, pathname }: { nav: NavItem[]; pathname: string }) {
  return (
    <nav aria-label="Main" className="px-3 py-4">
      <ul className="flex flex-col gap-1">
        {nav.map((item) => {
          const active = isActive(pathname, item);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
                  active ? "bg-primary-soft text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="size-[18px]" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function SidebarAccount({ name, email }: { name: string | null; email: string | null }) {
  return (
    <div className="border-t border-border p-3">
      <div className="flex items-center gap-3 px-2 py-2">
        <Avatar name={name} email={email} size="sm" />
        <div className="min-w-0 flex-1">
          {name && <p className="truncate text-sm font-medium text-foreground">{name}</p>}
          {email && <p className="truncate text-xs text-muted-foreground">{email}</p>}
        </div>
      </div>
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/signin" })}
        className="mt-1 flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-danger-soft hover:text-danger"
      >
        <LogOut className="size-[18px]" />
        Sign out
      </button>
    </div>
  );
}
'@

Write-ProjectFile "app/(dashboard)/layout.tsx" @'
"use client";

import type { ReactNode } from "react";
import { AppShell, type NavItem } from "@/components/layout/AppShell";
import StreakBadge from "@/components/StreakBadge";
import { StreakProvider } from "@/components/StreakContext";
import StreakModal from "@/components/StreakModal";
import { BookOpen, CreditCard, LayoutGrid, UserIcon } from "@/components/ui/icons";

const nav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid, exact: true },
  { href: "/courses", label: "Courses", icon: BookOpen, matches: ["/learn"] },
  { href: "/payments", label: "Payments", icon: CreditCard },
  { href: "/profile", label: "Profile", icon: UserIcon },
];

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <StreakProvider>
      <AppShell nav={nav} homeHref="/dashboard" accountHref="/profile" topbarExtra={<StreakBadge />} fullBleedPaths={["/learn/"]}>
        {children}
      </AppShell>
      <StreakModal />
    </StreakProvider>
  );
}
'@

Write-ProjectFile "app/admin/layout.tsx" @'
"use client";

import type { ReactNode } from "react";
import { AppShell, type NavItem } from "@/components/layout/AppShell";
import { BarChart, BookOpen, CreditCard, LayoutGrid, Target } from "@/components/ui/icons";

const nav: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutGrid, exact: true },
  { href: "/admin/courses", label: "Courses", icon: BookOpen, matches: ["/admin/lessons"] },
  { href: "/admin/skills", label: "Skills", icon: Target },
  { href: "/admin/levels", label: "Levels", icon: BarChart },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell nav={nav} homeHref="/admin" areaLabel="Admin">
      {children}
    </AppShell>
  );
}
'@

Write-ProjectFile "app/admin/page.tsx" @'
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge, ButtonLink, Card, CardHeader, ErrorState, PageHeader, PageLoader, Stat } from "@/components/ui";
import { BarChart, BookOpen, ChevronRight, Plus, Target, Wallet } from "@/components/ui/icons";
import { getCourses, type Course } from "@/lib/api/courses";
import { getLevels, type LearnerLevel } from "@/lib/api/learner-levels";
import { getAllPayments, type AdminPayment } from "@/lib/api/payments";
import { getSkills, type Skill } from "@/lib/api/skills";
import { formatDate, formatMoney, plural, refField } from "@/lib/utils";

interface OverviewData {
  courses: Course[];
  skills: Skill[];
  levels: LearnerLevel[];
  payments: AdminPayment[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const [courses, skills, levels, payments] = await Promise.all([
        getCourses(),
        getSkills(),
        getLevels(),
        getAllPayments().catch(() => [] as AdminPayment[]),
      ]);
      setData({ courses, skills, levels, payments });
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function retry() {
    setFailed(false);
    setData(null);
    load();
  }

  if (failed) return <ErrorState title="The overview didn't load" onRetry={retry} />;
  if (!data) return <PageLoader />;

  const published = data.courses.filter((course) => course.isPublished).length;
  const drafts = data.courses.filter((course) => !course.isPublished);
  const activeLevels = data.levels.filter((level) => level.isActive).length;
  const successful = data.payments.filter((payment) => payment.status === "success");
  const revenue = successful.reduce((sum, payment) => sum + payment.amount, 0);
  const recentPayments = [...data.payments]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <>
      <PageHeader
        title="Overview"
        description="Your catalog and revenue at a glance."
        actions={
          <ButtonLink href="/admin/courses?new=1" icon={<Plus />}>
            New course
          </ButtonLink>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Published courses" value={published} hint={`${data.courses.length} in total`} icon={<BookOpen />} />
        <Stat label="Skills" value={data.skills.length} icon={<Target />} />
        <Stat label="Active levels" value={activeLevels} hint={`${data.levels.length} in total`} icon={<BarChart />} />
        <Stat label="Revenue" value={formatMoney(revenue)} hint={plural(successful.length, "successful payment")} icon={<Wallet />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Drafts"
            description="Courses learners can't see yet."
            action={
              <ButtonLink href="/admin/courses" variant="ghost" size="sm">
                All courses
              </ButtonLink>
            }
          />
          {drafts.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Every course is published.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {drafts.slice(0, 5).map((course) => (
                <li key={course._id}>
                  <Link href={`/admin/courses/${course._id}`} className="group flex items-center justify-between gap-3 rounded-md py-3 text-sm">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-foreground group-hover:text-primary">{course.title}</span>
                      <span className="block truncate text-muted-foreground">{refField(course.levelId, "name") ?? "No level"}</span>
                    </span>
                    <ChevronRight className="text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Recent payments"
            action={
              <ButtonLink href="/admin/payments" variant="ghost" size="sm">
                All payments
              </ButtonLink>
            }
          />
          {recentPayments.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No payments yet. They appear here when learners buy a course.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {recentPayments.map((payment) => (
                <li key={payment._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-foreground">{refField(payment.courseId, "title") ?? "Course"}</span>
                    <span className="block truncate text-muted-foreground">{refField(payment.userId, "email") ?? "Unknown learner"}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-semibold tabular-nums text-foreground">{formatMoney(payment.amount)}</span>
                    {payment.status === "success" ? (
                      <span className="text-xs text-muted-foreground">{formatDate(payment.createdAt)}</span>
                    ) : (
                      <Badge tone="danger" dot>
                        Failed
                      </Badge>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
'@

Write-ProjectFile "components/StreakBadge.tsx" @'
"use client";

import { Flame } from "@/components/ui/icons";
import { cn, plural } from "@/lib/utils";
import { useStreak } from "./StreakContext";

/** Streak count in the top bar. Opens the streak details. */
export default function StreakBadge() {
  const { streak, loading, setIsModalOpen } = useStreak();

  if (loading) return <span aria-hidden="true" className="h-9 w-16 animate-pulse rounded-full bg-muted" />;

  const count = streak?.streakCount ?? 0;
  const label = count > 0 ? `${plural(count, "day")} streak. View details` : "No streak yet. View details";

  return (
    <button
      type="button"
      onClick={() => setIsModalOpen(true)}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold tabular-nums transition-colors",
        count > 0
          ? "border-primary/30 bg-primary-soft text-primary hover:border-primary/60"
          : "border-border bg-surface text-muted-foreground hover:text-foreground"
      )}
    >
      <Flame />
      {count}
    </button>
  );
}
'@

Write-ProjectFile "components/StreakCard.tsx" @'
"use client";

import { Card } from "@/components/ui/Card";
import { Check, Flame } from "@/components/ui/icons";
import { cn, plural } from "@/lib/utils";
import { useStreak } from "./StreakContext";

function lastSevenDays(history: string[], count: number) {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const iso = date.toISOString().slice(0, 10);
    const isToday = index === 6;
    return {
      iso,
      isToday,
      short: date.toLocaleDateString("en-GB", { weekday: "short" }),
      long: date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" }),
      active: history.includes(iso) || (isToday && count > 0),
    };
  });
}

/** Daily streak with the last seven days, shown on the dashboard. */
export default function StreakCard() {
  const { streak, loading } = useStreak();

  if (loading) {
    return (
      <Card>
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="size-12 animate-pulse rounded-full bg-muted" />
          <div className="flex-1 space-y-2">
            <span aria-hidden="true" className="block h-4 w-40 animate-pulse rounded bg-muted" />
            <span aria-hidden="true" className="block h-4 w-64 max-w-full animate-pulse rounded bg-muted" />
          </div>
        </div>
      </Card>
    );
  }

  const count = streak?.streakCount ?? 0;
  const best = Math.max(streak?.longestStreak ?? 0, count);
  const days = lastSevenDays(streak?.streakHistory ?? [], count);

  return (
    <Card>
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <span
            className={cn(
              "grid size-12 shrink-0 place-items-center rounded-full",
              count > 0 ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"
            )}
          >
            <Flame className="size-6" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">{count > 0 ? `${plural(count, "day")} in a row` : "Start a streak today"}</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {count > 0
                ? `Your best run is ${plural(best, "day")}. Come back tomorrow to keep it going.`
                : "Come back every day to build a learning habit."}
            </p>
          </div>
        </div>

        <ol aria-label="Last 7 days" className="flex items-end gap-2">
          {days.map((day) => (
            <li key={day.iso} className="flex flex-col items-center gap-1.5">
              <span className={cn("text-xs", day.isToday ? "font-semibold text-foreground" : "text-muted-foreground")}>
                {day.isToday ? "Today" : day.short}
              </span>
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-md",
                  day.active ? "bg-primary text-primary-foreground" : day.isToday ? "border-2 border-dashed border-primary/50" : "bg-muted"
                )}
              >
                {day.active && <Check className="size-4" strokeWidth={2.5} />}
                <span className="sr-only">{`${day.long}: ${day.active ? "active" : "no activity"}`}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}
'@

Write-ProjectFile "components/StreakModal.tsx" @'
"use client";

import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Flame } from "@/components/ui/icons";
import { plural } from "@/lib/utils";
import { useStreak } from "./StreakContext";

function streakCopy(count: number) {
  if (count <= 0) {
    return {
      title: "Start your streak",
      message: "Visit on consecutive days to build a streak. Today counts as soon as you sign in.",
    };
  }
  if (count === 1) return { title: "Your streak has started", message: "Come back tomorrow to make it two days in a row." };
  if (count < 7) return { title: `${count}-day streak`, message: "Keep it going. A little learning every day builds the habit." };
  if (count < 14) return { title: `${count}-day streak`, message: "More than a week in a row. Your daily practice is adding up." };
  return { title: `${count}-day streak`, message: "Two weeks or more without a break. Keep the run going." };
}

export default function StreakModal() {
  const { streak, isModalOpen, setIsModalOpen } = useStreak();
  const count = streak?.streakCount ?? 0;
  const best = Math.max(streak?.longestStreak ?? 0, count);
  const copy = streakCopy(count);
  const close = () => setIsModalOpen(false);

  return (
    <Dialog
      open={isModalOpen && streak !== null}
      onClose={close}
      size="sm"
      title={copy.title}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Close
          </Button>
          <ButtonLink href="/dashboard" onClick={close} data-autofocus="">
            Continue learning
          </ButtonLink>
        </>
      }
    >
      <p className="text-sm text-muted-foreground">{copy.message}</p>
      <dl className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-md border border-border p-4">
          <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Flame className="text-primary" />
            Current
          </dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums text-foreground">{plural(count, "day")}</dd>
        </div>
        <div className="rounded-md border border-border p-4">
          <dt className="text-sm text-muted-foreground">Best</dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums text-foreground">{plural(best, "day")}</dd>
        </div>
      </dl>
    </Dialog>
  );
}
'@

Write-Host ""
Write-Host "Batch 2 done."

# AI-BBI redesign - batch 3 of 8: landing page
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root "package.json"))) { throw "Run this from your project root (the folder with package.json)." }
$utf8 = New-Object System.Text.UTF8Encoding $false
function Write-ProjectFile([string]$RelativePath, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($full)) | Out-Null
  [System.IO.File]::WriteAllText($full, ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  wrote $RelativePath"
}
Write-Host "Batch 3: landing page"

Write-ProjectFile "lib/site-config.ts" @'
/**
 * Site-wide settings. Change the brand name, contact email, learner count
 * or currency here and every page that shows them updates.
 */
export const siteConfig = {
  name: "AI-BBI",
  tagline: "Learn AI one skill at a time",
  description:
    "Prove what you already know, unlock the courses you're ready for, and learn AI lesson by lesson.",
  contactEmail: "hello@ai-bbi.com",
  learnerCount: "12,000+",
  referralRewardPercent: 10,
  currency: { code: "NGN", locale: "en-NG" },
  /** Links to your legal pages. Leave them empty to hide the links. */
  legal: { termsUrl: "", privacyUrl: "" } as { termsUrl: string; privacyUrl: string },
} as const;
'@

Write-ProjectFile "content/landing.ts" @'
import type { PathStepStatus } from "@/components/ui/PathSteps";
import { BarChart, Compass, Flame, Gift, ListChecks, Route, type IconComponent } from "@/components/ui/icons";
import { siteConfig } from "@/lib/site-config";

/**
 * Landing page words. Edit anything here and the page updates.
 */

export const hero = {
  title: "Start from the skills you already have",
  description:
    "AI-BBI checks what you already know, unlocks the courses you're ready for, and shows the shortest path to the ones you're not.",
};

export interface HeroPathStep {
  status: PathStepStatus;
  title: string;
  detail: string;
  progress?: number;
}

/** The example learning path shown next to the headline. */
export const heroPath: { title: string; goal: string; steps: HeroPathStep[] } = {
  title: "Your path to machine learning foundations",
  goal: "Machine learning foundations",
  steps: [
    { status: "done", title: "Python basics", detail: "Verified in your skill check" },
    { status: "done", title: "Working with data in pandas", detail: "Course completed" },
    { status: "current", title: "Statistics for machine learning", detail: "Lesson 4 of 9", progress: 44 },
    { status: "locked", title: "Machine learning foundations", detail: "Unlocks when you master statistics" },
  ],
};

export const howItWorks = [
  {
    title: "Check your skills",
    description:
      "Choose the skills you already have and confirm each one with a few quick questions. Anything you pass counts as mastered.",
  },
  {
    title: "Unlock your courses",
    description:
      "Courses open as soon as you've mastered the skills they need. Locked courses show exactly what to learn first.",
  },
  {
    title: "Learn and level up",
    description:
      "Work through video and reading lessons, pass the quizzes, and earn new skills that unlock the next course.",
  },
];

export const features: { icon: IconComponent; title: string; description: string }[] = [
  {
    icon: Compass,
    title: "Skill check",
    description: "Prove what you already know during sign-up, so you never repeat material you've mastered.",
  },
  {
    icon: Route,
    title: "Prerequisite paths",
    description: "Every locked course shows the shortest sequence of courses that unlocks it.",
  },
  {
    icon: ListChecks,
    title: "Lesson quizzes",
    description: "Short quizzes check your understanding before you move on. Retake them as often as you need.",
  },
  {
    icon: BarChart,
    title: "Progress you can see",
    description: "Track each course lesson by lesson and pick up exactly where you stopped.",
  },
  {
    icon: Flame,
    title: "Daily streaks",
    description: "A streak counter that rewards showing up, so learning becomes a habit.",
  },
  {
    icon: Gift,
    title: "Referral rewards",
    description: `Share your link and earn ${siteConfig.referralRewardPercent}% of a friend's first course purchase.`,
  },
];

export interface ExampleCourse {
  level: string;
  title: string;
  description: string;
  requires: string[];
}

/** Example courses that show how prerequisites connect. Replace with your own. */
export const exampleCourses: ExampleCourse[] = [
  {
    level: "Beginner",
    title: "Python for data work",
    description: "Variables, functions and the core data structures you'll use in every AI project.",
    requires: [],
  },
  {
    level: "Intermediate",
    title: "Machine learning foundations",
    description: "Train, evaluate and improve models with scikit-learn, from linear regression to decision trees.",
    requires: ["Python basics", "Statistics for machine learning"],
  },
  {
    level: "Advanced",
    title: "Building with large language models",
    description: "Prompt design, retrieval and evaluation for applications that use LLMs.",
    requires: ["Machine learning foundations"],
  },
];

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

/**
 * Add real quotes from learners, with their permission.
 * The section stays hidden while this list is empty. Example:
 * { quote: "...", name: "First name L.", role: "What they study or do" },
 */
export const testimonials: Testimonial[] = [];

export const faqs: { question: string; answer: string }[] = [
  {
    question: "How does the skill check work?",
    answer:
      "When you sign up, you pick the skills you already have and answer a few questions for each one. Pass and the skill is marked as mastered, so any course that needs it unlocks straight away. Skip it and you start with the foundation courses.",
  },
  {
    question: "Why is a course locked?",
    answer:
      "A locked course needs skills you haven't mastered yet. Its page lists them and shows the shortest sequence of courses that teaches them.",
  },
  {
    question: "Is it free?",
    answer:
      "Creating an account is free, and some courses are free too. Paid courses show their price before you enroll, and you pay securely online.",
  },
  {
    question: "Can I learn at my own pace?",
    answer:
      "Yes. There are no deadlines. Your progress is saved after every lesson, so you can stop and pick up where you left off on any device.",
  },
  {
    question: "How do lesson quizzes work?",
    answer:
      "Some lessons end with a short quiz. If the quiz is required, you need to reach its pass mark to complete the lesson. You can retake it as many times as you like.",
  },
  {
    question: "How do referrals work?",
    answer: `Share your referral code or link from your profile. When someone you refer buys their first course, you earn ${siteConfig.referralRewardPercent}% of what they paid.`,
  },
];
'@

Write-ProjectFile "app/page.tsx" @'
import { auth } from "@/auth";
import CoursesPreview from "@/components/landing/CoursesPreview";
import CTABanner from "@/components/landing/CTABanner";
import FAQ from "@/components/landing/FAQ";
import Features from "@/components/landing/Features";
import Footer from "@/components/landing/Footer";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import Navbar from "@/components/landing/Navbar";
import Testimonials from "@/components/landing/Testimonials";
import { homePathFor } from "@/lib/routes";

export default async function LandingPage() {
  const session = await auth();
  const signedIn = Boolean(session);
  const homeHref = homePathFor(session);

  return (
    <>
      <Navbar signedIn={signedIn} homeHref={homeHref} />
      <main id="main-content">
        <Hero signedIn={signedIn} homeHref={homeHref} />
        <HowItWorks />
        <Features />
        <CoursesPreview signedIn={signedIn} />
        <Testimonials />
        <FAQ />
        <CTABanner signedIn={signedIn} homeHref={homeHref} />
      </main>
      <Footer />
    </>
  );
}
'@

Write-ProjectFile "components/landing/Navbar.tsx" @'
"use client";

import { useState } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ButtonLink, Dialog, IconButton, Logo } from "@/components/ui";
import { Menu } from "@/components/ui/icons";

const links = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Courses", href: "#courses" },
  { label: "Questions", href: "#faq" },
];

export default function Navbar({ signedIn, homeHref }: { signedIn: boolean; homeHref: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const homeLabel = homeHref === "/admin" ? "Open admin" : "Go to dashboard";
  const close = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="page-width flex h-16 items-center gap-8">
        <Logo />

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-6">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden items-center gap-2 sm:flex">
            {signedIn ? (
              <ButtonLink href={homeHref}>{homeLabel}</ButtonLink>
            ) : (
              <>
                <ButtonLink href="/signin" variant="ghost">
                  Sign in
                </ButtonLink>
                <ButtonLink href="/signup">Get started</ButtonLink>
              </>
            )}
          </div>
          <IconButton label="Open menu" icon={<Menu className="size-5" />} onClick={() => setMenuOpen(true)} className="-mr-2 md:hidden" />
        </div>
      </div>

      <Dialog
        open={menuOpen}
        onClose={close}
        placement="right"
        size="sm"
        title="Menu"
        footer={
          signedIn ? (
            <ButtonLink href={homeHref} fullWidth onClick={close}>
              {homeLabel}
            </ButtonLink>
          ) : (
            <div className="grid w-full gap-3">
              <ButtonLink href="/signup" fullWidth>
                Get started
              </ButtonLink>
              <ButtonLink href="/signin" variant="secondary" fullWidth>
                Sign in
              </ButtonLink>
            </div>
          )
        }
      >
        <nav aria-label="Sections">
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={close} className="block border-b border-border py-3.5 text-base font-medium text-foreground">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Dialog>
    </header>
  );
}
'@

Write-ProjectFile "components/landing/Hero.tsx" @'
import { ButtonLink, Card, PathStep, PathSteps, Progress } from "@/components/ui";
import { hero, heroPath } from "@/content/landing";
import { siteConfig } from "@/lib/site-config";

export default function Hero({ signedIn, homeHref }: { signedIn: boolean; homeHref: string }) {
  return (
    <section className="border-b border-border">
      <div className="page-width grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:py-24">
        <div>
          <h1 className="max-w-xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{hero.title}</h1>
          <p className="mt-5 max-w-lg text-base text-muted-foreground sm:text-lg">{hero.description}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            {signedIn ? (
              <ButtonLink href={homeHref} size="lg">
                {homeHref === "/admin" ? "Open admin" : "Go to your dashboard"}
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/signup" size="lg">
                  Create free account
                </ButtonLink>
                <ButtonLink href="/signin" size="lg" variant="secondary">
                  Sign in
                </ButtonLink>
              </>
            )}
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            Free to join. {siteConfig.learnerCount} learners and counting.
          </p>
        </div>

        {/* The skill path: the signature visual of the product */}
        <figure aria-label={`Example learning path to ${heroPath.goal}`} className="w-full lg:max-w-md lg:justify-self-end">
          <Card padding="lg">
            <p className="text-lg font-semibold text-foreground">{heroPath.title}</p>
            <PathSteps className="mt-6">
              {heroPath.steps.map((step) => (
                <PathStep key={step.title} status={step.status}>
                  <p className="text-sm font-medium leading-6 text-foreground">{step.title}</p>
                  <p className="text-sm text-muted-foreground">{step.detail}</p>
                  {step.progress !== undefined && <Progress value={step.progress} label={`${step.title} progress`} className="mt-2.5 max-w-48" />}
                </PathStep>
              ))}
            </PathSteps>
          </Card>
        </figure>
      </div>
    </section>
  );
}
'@

Write-ProjectFile "components/landing/HowItWorks.tsx" @'
import { howItWorks } from "@/content/landing";

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-b border-border bg-surface">
      <div className="page-width py-16 sm:py-20">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">How it works</h2>
        <p className="mt-3 max-w-xl text-muted-foreground">Three steps from sign-up to your first unlocked course.</p>

        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {howItWorks.map((step, index) => (
            <li
              key={step.title}
              className="relative md:not-last:after:absolute md:not-last:after:left-12 md:not-last:after:-right-6 md:not-last:after:top-4 md:not-last:after:h-0.5 md:not-last:after:rounded-full md:not-last:after:bg-border-strong"
            >
              <span className="grid size-8 place-items-center rounded-full border-2 border-primary text-sm font-semibold text-primary">{index + 1}</span>
              <h3 className="mt-5 text-base font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
'@

Write-ProjectFile "components/landing/Features.tsx" @'
import { features } from "@/content/landing";

export default function Features() {
  return (
    <section id="features" className="scroll-mt-20">
      <div className="page-width grid gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Built around what you can do</h2>
          <p className="mt-3 max-w-sm text-muted-foreground">
            Courses, lessons and quizzes all connect to the skills they teach, so your progress always means something.
          </p>
        </div>

        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="border-t border-border pt-5">
              <dt className="flex items-center gap-2.5 text-base font-semibold text-foreground">
                <Icon className="size-5 text-primary" />
                {title}
              </dt>
              <dd className="mt-2 text-sm text-muted-foreground">{description}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
'@

Write-ProjectFile "components/landing/CoursesPreview.tsx" @'
import { Badge, ButtonLink, Card } from "@/components/ui";
import { Lock, Unlock } from "@/components/ui/icons";
import { exampleCourses } from "@/content/landing";

export default function CoursesPreview({ signedIn }: { signedIn: boolean }) {
  return (
    <section id="courses" className="scroll-mt-20 border-t border-border">
      <div className="page-width py-16 sm:py-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">Courses that build on each other</h2>
            <p className="mt-3 max-w-xl text-muted-foreground">
              Every course lists the skills it needs before you start. Here are three examples of how they connect.
            </p>
          </div>
          <ButtonLink href={signedIn ? "/courses" : "/signup"} variant="secondary">
            Browse all courses
          </ButtonLink>
        </div>

        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {exampleCourses.map((course) => (
            <li key={course.title}>
              <Card className="flex h-full flex-col">
                <Badge className="self-start">{course.level}</Badge>
                <h3 className="mt-4 text-base font-semibold text-foreground">{course.title}</h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{course.description}</p>
                <p className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-sm">
                  {course.requires.length === 0 ? (
                    <>
                      <Unlock className="mt-0.5 text-success" />
                      <span className="text-foreground">No prerequisites</span>
                    </>
                  ) : (
                    <>
                      <Lock className="mt-0.5 text-warning" />
                      <span className="text-muted-foreground">
                        Needs <span className="text-foreground">{course.requires.join(" and ")}</span>
                      </span>
                    </>
                  )}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
'@

Write-ProjectFile "components/landing/Testimonials.tsx" @'
import { testimonials } from "@/content/landing";

/** Hidden until real learner quotes are added in content/landing.ts. */
export default function Testimonials() {
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="scroll-mt-20 border-t border-border">
      <div className="page-width py-16 sm:py-20">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">What learners say</h2>
        <ul className="mt-10 grid gap-8 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <li key={testimonial.name}>
              <figure className="flex h-full flex-col border-l-2 border-primary pl-5">
                <blockquote className="flex-1 font-reading text-base leading-relaxed text-foreground">
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-4 text-sm">
                  <span className="block font-medium text-foreground">{testimonial.name}</span>
                  <span className="block text-muted-foreground">{testimonial.role}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
'@

Write-ProjectFile "components/landing/FAQ.tsx" @'
import { ChevronDown } from "@/components/ui/icons";
import { faqs } from "@/content/landing";
import { siteConfig } from "@/lib/site-config";

export default function FAQ() {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-border bg-surface">
      <div className="page-width grid gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Questions</h2>
          <p className="mt-3 max-w-sm text-muted-foreground">
            Something else on your mind? Email{" "}
            <a href={`mailto:${siteConfig.contactEmail}`} className="font-medium text-primary underline underline-offset-4">
              {siteConfig.contactEmail}
            </a>
            .
          </p>
        </div>

        <div className="divide-y divide-border border-y border-border">
          {faqs.map((faq, index) => (
            <details key={faq.question} className="group" open={index === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-medium text-foreground [&::-webkit-details-marker]:hidden">
                {faq.question}
                <ChevronDown className="size-5 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="max-w-2xl pb-5 pr-8 text-sm text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
'@

Write-ProjectFile "components/landing/CTABanner.tsx" @'
import Link from "next/link";

export default function CTABanner({ signedIn, homeHref }: { signedIn: boolean; homeHref: string }) {
  const label = signedIn ? (homeHref === "/admin" ? "Open admin" : "Go to your dashboard") : "Create free account";

  return (
    <section className="bg-primary text-primary-foreground">
      <div className="page-width flex flex-col items-start gap-8 py-14 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <h2 className="text-2xl font-semibold tracking-tight">See which courses you can start today</h2>
          <p className="mt-3 opacity-90">
            Create a free account, take the skill check, and the courses that match what you know unlock straight away.
          </p>
        </div>
        <Link
          href={signedIn ? homeHref : "/signup"}
          className="inline-flex h-12 shrink-0 items-center rounded-md bg-primary-foreground px-6 text-base font-semibold text-primary transition-opacity hover:opacity-90 focus-visible:outline-primary-foreground"
        >
          {label}
        </Link>
      </div>
    </section>
  );
}
'@

Write-ProjectFile "components/landing/Footer.tsx" @'
import Link from "next/link";
import { Logo } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";

const columns = [
  {
    heading: "Learn",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Features", href: "/#features" },
      { label: "Courses", href: "/#courses" },
      { label: "Questions", href: "/#faq" },
    ],
  },
  {
    heading: "Account",
    links: [
      { label: "Sign in", href: "/signin" },
      { label: "Create account", href: "/signup" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();
  const { termsUrl, privacyUrl } = siteConfig.legal;

  return (
    <footer className="border-t border-border bg-surface">
      <div className="page-width grid gap-10 py-12 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="sm:col-span-3 lg:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">{siteConfig.description}</p>
        </div>

        {columns.map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="text-sm font-semibold text-foreground">{column.heading}</h2>
            <ul className="mt-4 space-y-3">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="text-sm font-semibold text-foreground">Contact</h2>
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="mt-4 inline-block rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            {siteConfig.contactEmail}
          </a>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="page-width flex flex-col gap-3 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {siteConfig.name}
          </p>
          {(termsUrl || privacyUrl) && (
            <div className="flex gap-6">
              {termsUrl && (
                <Link href={termsUrl} className="hover:text-foreground">
                  Terms
                </Link>
              )}
              {privacyUrl && (
                <Link href={privacyUrl} className="hover:text-foreground">
                  Privacy
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
'@

Write-Host ""
Write-Host "Batch 3 done."

# AI-BBI redesign - batch 4 of 8: sign in, sign up, OTP, onboarding
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root "package.json"))) { throw "Run this from your project root (the folder with package.json)." }
$utf8 = New-Object System.Text.UTF8Encoding $false
function Write-ProjectFile([string]$RelativePath, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($full)) | Out-Null
  [System.IO.File]::WriteAllText($full, ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  wrote $RelativePath"
}
Write-Host "Batch 4: sign in, sign up, OTP, onboarding"

Write-ProjectFile "components/AuthIcons.tsx" @'
import type { SVGProps } from "react";

/** Official brand marks for the social sign-in buttons. */
export function GoogleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden="true" focusable="false" {...props}>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
    </svg>
  );
}

export function GitHubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.164 22 16.418 22 12c0-5.523-4.477-10-10-10z"
      />
    </svg>
  );
}
'@

Write-ProjectFile "components/OTPInput.tsx" @'
"use client";

import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";

interface OTPInputProps {
  length?: number;
  onSubmit: (code: string) => void;
  isVerifying: boolean;
  hasError?: boolean;
}

/**
 * Six boxes for the email code. Submits automatically when full.
 * Supports paste and phone autofill. Give it a new `key` to clear it.
 */
export default function OTPInput({ length = 6, onSubmit, isVerifying, hasError = false }: OTPInputProps) {
  const [digits, setDigits] = useState<string[]>(() => Array(length).fill(""));
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  function focusAt(index: number) {
    inputs.current[Math.max(0, Math.min(length - 1, index))]?.focus();
  }

  function commit(next: string[]) {
    setDigits(next);
    if (!isVerifying && next.every(Boolean)) onSubmit(next.join(""));
  }

  function fillFrom(start: number, numbers: string) {
    const next = [...digits];
    for (let i = 0; i < numbers.length && start + i < length; i++) next[start + i] = numbers[i];
    commit(next);
    focusAt(Math.min(start + numbers.length, length - 1));
  }

  function handleChange(value: string, index: number) {
    let numbers = value.replace(/\D/g, "");
    if (!numbers) return;
    // Typing after an existing digit: keep only the new one.
    if (numbers.length === 2 && digits[index] && numbers[0] === digits[index]) numbers = numbers[1];
    if (numbers.length > 1) {
      fillFrom(index, numbers);
      return;
    }
    const next = [...digits];
    next[index] = numbers;
    commit(next);
    if (index < length - 1) focusAt(index + 1);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
        setDigits(next);
      } else if (index > 0) {
        next[index - 1] = "";
        setDigits(next);
        focusAt(index - 1);
      }
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusAt(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusAt(index + 1);
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const numbers = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (numbers) fillFrom(0, numbers);
  }

  return (
    <div className={cn("flex flex-col gap-3", hasError && "animate-shake")}>
      <div role="group" aria-label="Verification code" className="flex justify-between gap-2">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              inputs.current[index] = element;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            value={digit}
            disabled={isVerifying}
            aria-label={`Digit ${index + 1} of ${length}`}
            aria-invalid={hasError || undefined}
            onChange={(event) => handleChange(event.target.value, index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onPaste={handlePaste}
            onFocus={(event) => event.target.select()}
            className={cn(
              "h-14 w-full min-w-0 rounded-md border bg-surface text-center text-xl font-semibold tabular-nums text-foreground caret-primary transition-colors focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/20 disabled:opacity-60",
              hasError ? "border-danger" : digit ? "border-border-strong" : "border-border"
            )}
          />
        ))}
      </div>
      <div className="min-h-5 text-sm" aria-live="polite">
        {isVerifying ? (
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <Spinner />
            Checking your code
          </span>
        ) : hasError ? (
          <span className="text-danger">That code didn&apos;t match. Check your email and enter it again.</span>
        ) : null}
      </div>
    </div>
  );
}
'@

Write-ProjectFile "components/auth/AuthShell.tsx" @'
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Logo, PathStep, PathSteps } from "@/components/ui";
import { hero, heroPath } from "@/content/landing";
import { siteConfig } from "@/lib/site-config";

/** Two-panel layout for sign in and sign up. The left panel hides on small screens. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="hidden flex-col justify-between gap-10 border-r border-border bg-surface p-10 lg:flex xl:p-12">
        <Logo />
        <div className="max-w-sm">
          <p className="text-2xl font-semibold tracking-tight text-foreground">{hero.title}</p>
          <PathSteps className="mt-10" label="Example learning path">
            {heroPath.steps.map((step) => (
              <PathStep key={step.title} status={step.status} size="sm">
                <p className="text-sm font-medium leading-5 text-foreground">{step.title}</p>
                <p className="text-sm text-muted-foreground">{step.detail}</p>
              </PathStep>
            ))}
          </PathSteps>
        </div>
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} {siteConfig.name}
        </p>
      </aside>

      <div className="flex min-w-0 flex-col">
        <div className="flex h-16 shrink-0 items-center px-4 sm:px-6">
          <Logo className="lg:hidden" />
          <ThemeToggle className="ml-auto" />
        </div>
        <main id="main-content" className="flex flex-1 items-start justify-center px-4 pb-16 pt-6 sm:items-center sm:px-6 sm:pt-0">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
    </div>
  );
}
'@

Write-ProjectFile "components/auth/SocialButtons.tsx" @'
"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { GitHubIcon, GoogleIcon } from "@/components/AuthIcons";
import { Button, useErrorDialog } from "@/components/ui";

type Provider = "google" | "github";

export function SocialButtons({ redirectTo, disabled = false }: { redirectTo: string; disabled?: boolean }) {
  const [pending, setPending] = useState<Provider | null>(null);
  const showError = useErrorDialog();

  async function continueWith(provider: Provider) {
    setPending(provider);
    try {
      await signIn(provider, { redirectTo });
    } catch (error) {
      setPending(null);
      showError({ title: "Sign-in didn't start", error });
    }
  }

  return (
    <div className="grid gap-3">
      <Button
        variant="secondary"
        size="lg"
        fullWidth
        icon={<GoogleIcon />}
        loading={pending === "google"}
        disabled={disabled || pending !== null}
        onClick={() => continueWith("google")}
      >
        Continue with Google
      </Button>
      <Button
        variant="secondary"
        size="lg"
        fullWidth
        icon={<GitHubIcon />}
        loading={pending === "github"}
        disabled={disabled || pending !== null}
        onClick={() => continueWith("github")}
      >
        Continue with GitHub
      </Button>
    </div>
  );
}

export function AuthDivider() {
  return (
    <div className="my-6 flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
      or
    </div>
  );
}
'@

Write-ProjectFile "components/auth/CodeStep.tsx" @'
"use client";

import { useEffect, useState } from "react";
import OTPInput from "@/components/OTPInput";
import { Spinner } from "@/components/ui";
import { CheckCircle, ChevronLeft } from "@/components/ui/icons";

const RESEND_SECONDS = 60;

interface CodeStepProps {
  email: string;
  title: string;
  verifying: boolean;
  hasError: boolean;
  /** Increase after a wrong code to clear the boxes */
  attempt: number;
  onSubmit: (code: string) => void;
  onBack: () => void;
  /** Return true when a new code was sent */
  onResend: () => Promise<boolean>;
}

export function CodeStep({ email, title, verifying, hasError, attempt, onSubmit, onBack, onResend }: CodeStepProps) {
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  async function resend() {
    setResending(true);
    const sent = await onResend();
    setResending(false);
    if (sent) setSecondsLeft(RESEND_SECONDS);
  }

  return (
    <div className="animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        disabled={verifying}
        className="-ml-1 mb-6 inline-flex items-center gap-1 rounded-md px-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
      >
        <ChevronLeft />
        Use a different email
      </button>

      <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Enter the 6-digit code we sent to <span className="font-medium text-foreground">{email}</span>.
      </p>

      <div className="mt-8">
        <OTPInput key={attempt} onSubmit={onSubmit} isVerifying={verifying} hasError={hasError} />
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        {secondsLeft > 0 ? (
          <>Didn&apos;t get it? You can request a new code in {secondsLeft}s.</>
        ) : (
          <>
            Didn&apos;t get it?{" "}
            <button type="button" onClick={resend} disabled={resending} className="font-medium text-primary hover:underline disabled:opacity-50">
              {resending ? "Sending" : "Send a new code"}
            </button>
          </>
        )}
      </p>
    </div>
  );
}

export function AuthDone({ title, message }: { title: string; message: string }) {
  return (
    <div role="status" className="flex animate-fade-in flex-col items-start">
      <span className="grid size-12 place-items-center rounded-full bg-success-soft text-success">
        <CheckCircle className="size-6" />
      </span>
      <h1 className="mt-5 text-xl font-semibold tracking-tight text-foreground">{title}</h1>
      <p className="mt-1.5 flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner />
        {message}
      </p>
    </div>
  );
}
'@

Write-ProjectFile "app/signin/page.tsx" @'
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { Suspense, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { requestOtp } from "@/app/actions/auth";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthDone, CodeStep } from "@/components/auth/CodeStep";
import { AuthDivider, SocialButtons } from "@/components/auth/SocialButtons";
import { Button, Field, Input, Spinner, useErrorDialog } from "@/components/ui";
import { Mail } from "@/components/ui/icons";
import { homePathFor, safeCallbackUrl } from "@/lib/routes";
import { siteConfig } from "@/lib/site-config";

type Step = "email" | "code" | "done";

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <AuthShell>
          <div className="flex justify-center py-10">
            <Spinner className="size-6 text-primary" />
          </div>
        </AuthShell>
      }
    >
      <SignInContent />
    </Suspense>
  );
}

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));
  const showError = useErrorDialog();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [codeError, setCodeError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  async function sendCode(address: string) {
    const result = await requestOtp(address);
    if (!result.ok) {
      showError({
        title: "Your code wasn't sent",
        message: result.message || "Check the email address and try again.",
      });
    }
    return result.ok;
  }

  async function handleEmailSubmit(event: FormEvent) {
    event.preventDefault();
    const address = email.trim();
    if (!address) return;
    setSending(true);
    const sent = await sendCode(address);
    setSending(false);
    if (sent) {
      setEmail(address);
      setCodeError(false);
      setStep("code");
    }
  }

  async function handleCode(code: string) {
    setVerifying(true);
    setCodeError(false);
    const result = await signIn("credentials", { email, otp: code, redirect: false });
    if (!result || result.error) {
      setVerifying(false);
      setCodeError(true);
      setAttempt((value) => value + 1);
      return;
    }
    setStep("done");
    const session = await getSession();
    router.replace(callbackUrl ?? homePathFor(session));
  }

  async function handleResend() {
    const sent = await sendCode(email);
    if (sent) toast.success("New code sent");
    return sent;
  }

  return (
    <AuthShell>
      {step === "email" && (
        <div className="animate-fade-in">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Sign in</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Pick up where you left off.</p>

          <div className="mt-8">
            <SocialButtons redirectTo={callbackUrl ?? "/welcome"} disabled={sending} />
          </div>

          <AuthDivider />

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <Field label="Email" htmlFor="email">
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                size="lg"
                icon={<Mail className="size-[18px]" />}
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={sending}
              />
            </Field>
            <Button type="submit" size="lg" fullWidth loading={sending} disabled={!email.trim()}>
              Email me a sign-in code
            </Button>
          </form>

          <p className="mt-8 text-sm text-muted-foreground">
            New to {siteConfig.name}?{" "}
            <Link href="/signup" className="font-medium text-primary hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      )}

      {step === "code" && (
        <CodeStep
          email={email}
          title="Check your email"
          verifying={verifying}
          hasError={codeError}
          attempt={attempt}
          onSubmit={handleCode}
          onBack={() => setStep("email")}
          onResend={handleResend}
        />
      )}

      {step === "done" && <AuthDone title="You're signed in" message="Taking you to your account" />}
    </AuthShell>
  );
}
'@

Write-ProjectFile "app/signup/page.tsx" @'
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Suspense, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { requestSignup } from "@/app/actions/auth";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthDone, CodeStep } from "@/components/auth/CodeStep";
import { AuthDivider, SocialButtons } from "@/components/auth/SocialButtons";
import { Alert, Button, Field, Input, Spinner, useErrorDialog } from "@/components/ui";
import { Mail, Share, UserIcon } from "@/components/ui/icons";
import { siteConfig } from "@/lib/site-config";

type Step = "details" | "code" | "done";

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <AuthShell>
          <div className="flex justify-center py-10">
            <Spinner className="size-6 text-primary" />
          </div>
        </AuthShell>
      }
    >
      <SignUpContent />
    </Suspense>
  );
}

function splitName(fullName: string) {
  const [firstName = "", ...rest] = fullName.trim().split(/\s+/);
  return { firstName, lastName: rest.join(" ") };
}

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const showError = useErrorDialog();

  const [referralFromLink] = useState(() => searchParams.get("ref")?.toUpperCase() ?? "");
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [referralCode, setReferralCode] = useState(referralFromLink);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [codeError, setCodeError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const { termsUrl, privacyUrl } = siteConfig.legal;

  async function sendCode() {
    const { firstName, lastName } = splitName(name);
    const result = await requestSignup(email.trim(), firstName, lastName, referralCode.trim() || undefined);
    if (!result.ok) {
      showError({
        title: "Your account wasn't created",
        message: result.message || "Check your details and try again.",
      });
    }
    return result.ok;
  }

  async function handleDetailsSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSending(true);
    const sent = await sendCode();
    setSending(false);
    if (sent) {
      setEmail(email.trim());
      setCodeError(false);
      setStep("code");
    }
  }

  async function handleCode(code: string) {
    setVerifying(true);
    setCodeError(false);
    const result = await signIn("credentials", { email, otp: code, redirect: false });
    if (!result || result.error) {
      setVerifying(false);
      setCodeError(true);
      setAttempt((value) => value + 1);
      return;
    }
    setStep("done");
    router.replace("/onboarding");
  }

  async function handleResend() {
    const sent = await sendCode();
    if (sent) toast.success("New code sent");
    return sent;
  }

  const firstName = splitName(name).firstName;

  return (
    <AuthShell>
      {step === "details" && (
        <div className="animate-fade-in">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Create your account</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Free to join. We&apos;ll email you a code to confirm it&apos;s you.</p>

          {referralFromLink && (
            <Alert tone="success" className="mt-6">
              Referral code <span className="font-semibold text-foreground">{referralFromLink}</span> will be applied.
            </Alert>
          )}

          <div className="mt-8">
            <SocialButtons redirectTo="/welcome" disabled={sending} />
          </div>

          <AuthDivider />

          <form onSubmit={handleDetailsSubmit} className="space-y-4">
            <Field label="Full name" htmlFor="name">
              <Input
                id="name"
                autoComplete="name"
                required
                size="lg"
                icon={<UserIcon className="size-[18px]" />}
                placeholder="Ada Okafor"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={sending}
              />
            </Field>
            <Field label="Email" htmlFor="email">
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                size="lg"
                icon={<Mail className="size-[18px]" />}
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={sending}
              />
            </Field>
            <Field label="Referral code" htmlFor="referral" optional>
              <Input
                id="referral"
                size="lg"
                icon={<Share className="size-[18px]" />}
                placeholder="A3F9C1B2"
                maxLength={12}
                value={referralCode}
                onChange={(event) => setReferralCode(event.target.value.toUpperCase())}
                disabled={sending}
                className="font-mono tracking-widest"
              />
            </Field>
            <Button type="submit" size="lg" fullWidth loading={sending} disabled={!name.trim() || !email.trim()}>
              Create account
            </Button>
          </form>

          {(termsUrl || privacyUrl) && (
            <p className="mt-4 text-xs text-muted-foreground">
              By creating an account you agree to the{" "}
              {termsUrl && (
                <Link href={termsUrl} className="underline underline-offset-2 hover:text-foreground">
                  Terms
                </Link>
              )}
              {termsUrl && privacyUrl && " and "}
              {privacyUrl && (
                <Link href={privacyUrl} className="underline underline-offset-2 hover:text-foreground">
                  Privacy Policy
                </Link>
              )}
              .
            </p>
          )}

          <p className="mt-8 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/signin" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      )}

      {step === "code" && (
        <CodeStep
          email={email}
          title="Confirm your email"
          verifying={verifying}
          hasError={codeError}
          attempt={attempt}
          onSubmit={handleCode}
          onBack={() => setStep("details")}
          onResend={handleResend}
        />
      )}

      {step === "done" && (
        <AuthDone title={firstName ? `Welcome, ${firstName}` : "Your account is ready"} message="Setting up your skill check" />
      )}
    </AuthShell>
  );
}
'@

Write-ProjectFile "app/onboarding/page.tsx" @'
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  CheckboxField,
  Chip,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Logo,
  PageLoader,
  Progress,
  Spinner,
  useErrorDialog,
} from "@/components/ui";
import { CheckCircle, ChevronLeft, Compass, Search, XCircle } from "@/components/ui/icons";
import {
  getSkillPlacementQuiz,
  getStudentSkills,
  submitSkillPlacement,
  type Skill,
  type SkillPlacementResult,
  type SkillPlacementSet,
} from "@/lib/api/student";
import { plural } from "@/lib/utils";

type Step = "select" | "quiz" | "checking" | "result" | "unavailable";

export default function OnboardingPage() {
  const showError = useErrorDialog();
  const [step, setStep] = useState<Step>("select");

  // Step 1: choose skills
  const [skills, setSkills] = useState<Skill[] | null>(null);
  const [skillsFailed, setSkillsFailed] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  // Step 2: answer questions
  const [sets, setSets] = useState<SkillPlacementSet[]>([]);
  const [setIndex, setSetIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showMissing, setShowMissing] = useState(false);
  const [result, setResult] = useState<SkillPlacementResult | null>(null);

  const loadSkills = useCallback(async () => {
    try {
      setSkills(await getStudentSkills());
    } catch {
      setSkillsFailed(true);
    }
  }, []);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  const categories = useMemo(
    () => Array.from(new Set((skills ?? []).map((skill) => skill.category).filter(Boolean))).sort(),
    [skills]
  );

  const groups = useMemo(() => {
    const term = query.trim().toLowerCase();
    const map = new Map<string, Skill[]>();
    for (const skill of skills ?? []) {
      const group = skill.category || "General";
      if (category !== "all" && skill.category !== category) continue;
      if (term && !skill.name.toLowerCase().includes(term) && !group.toLowerCase().includes(term)) continue;
      map.set(group, [...(map.get(group) ?? []), skill]);
    }
    return Array.from(map.entries());
  }, [skills, category, query]);

  function toggleSkill(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function selectShown() {
    const shown = groups.flatMap(([, list]) => list.map((skill) => skill._id));
    setSelected((current) => Array.from(new Set([...current, ...shown])));
  }

  async function startCheck() {
    setLoadingQuiz(true);
    try {
      const quiz = await getSkillPlacementQuiz(selected);
      const withQuestions = quiz.filter((set) => set.questions && set.questions.length > 0);
      if (withQuestions.length === 0) {
        setStep("unavailable");
        return;
      }
      setSets(withQuestions);
      setSetIndex(0);
      setQuestionIndex(0);
      setAnswers({});
      setShowMissing(false);
      setStep("quiz");
    } catch (error) {
      showError({ title: "The skill check didn't load", error, actionLabel: "Try again", onAction: startCheck });
    } finally {
      setLoadingQuiz(false);
    }
  }

  // Quiz navigation
  const allQuestions = useMemo(() => sets.flatMap((set) => set.questions), [sets]);
  const currentSet = sets[setIndex];
  const question = currentSet?.questions[questionIndex];
  const position = sets.slice(0, setIndex).reduce((count, set) => count + set.questions.length, 0) + questionIndex + 1;
  const isAnswered = (id: string) => (answers[id] ?? "").trim() !== "";
  const answeredCount = allQuestions.filter((item) => isAnswered(item._id)).length;
  const unansweredCount = allQuestions.length - answeredCount;
  const skillName = (id: string) => skills?.find((skill) => skill._id === id)?.name ?? "Skill check";

  function setAnswer(questionId: string, value: string) {
    setAnswers((current) => ({ ...current, [questionId]: value }));
  }

  function jumpTo(flatIndex: number) {
    let remaining = flatIndex;
    for (let i = 0; i < sets.length; i++) {
      const count = sets[i].questions.length;
      if (remaining < count) {
        setSetIndex(i);
        setQuestionIndex(remaining);
        return;
      }
      remaining -= count;
    }
  }

  function goNext() {
    jumpTo(position);
  }

  function goPrevious() {
    jumpTo(position - 2);
  }

  async function submitAnswers() {
    const firstMissing = allQuestions.findIndex((item) => !isAnswered(item._id));
    if (firstMissing !== -1) {
      setShowMissing(true);
      jumpTo(firstMissing);
      return;
    }
    setStep("checking");
    try {
      const payload = {
        results: sets.map((set) => ({
          skillId: set.skillId,
          answers: set.questions.map((item) => ({ questionId: item._id, answer: answers[item._id] ?? "" })),
        })),
      };
      setResult(await submitSkillPlacement(payload));
      setStep("result");
    } catch (error) {
      setStep("quiz");
      showError({ title: "Your answers weren't submitted", error, actionLabel: "Try again", onAction: submitAnswers });
    }
  }

  return (
    <div className="min-h-dvh">
      <header className="border-b border-border bg-surface">
        <div className="page-width flex h-16 items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
      </header>

      <main id="main-content" className="page-width py-10 sm:py-14">
        <div className="mx-auto max-w-3xl">
          {step === "select" && (
            <div className="animate-fade-in">
              <p className="text-sm text-muted-foreground">Step 1 of 2</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">Which of these skills do you already have?</h1>
              <p className="mt-2 max-w-xl text-muted-foreground">
                Pick any you know. You&apos;ll answer a few questions for each one, and every skill you pass unlocks the courses that need it.
              </p>

              {skillsFailed ? (
                <ErrorState
                  title="Skills didn't load"
                  onRetry={() => {
                    setSkillsFailed(false);
                    loadSkills();
                  }}
                />
              ) : !skills ? (
                <PageLoader label="Loading skills" />
              ) : (
                <>
                  <div className="mt-8 space-y-4">
                    <Input
                      type="search"
                      aria-label="Search skills"
                      placeholder="Search skills, for example Python or statistics"
                      icon={<Search />}
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                    />
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      <Chip selected={category === "all"} onClick={() => setCategory("all")} count={skills.length}>
                        All
                      </Chip>
                      {categories.map((name) => (
                        <Chip key={name} selected={category === name} onClick={() => setCategory(name)}>
                          {name}
                        </Chip>
                      ))}
                    </div>
                  </div>

                  {groups.length === 0 ? (
                    <EmptyState className="mt-6" title="No skills match your search" description="Try a different word, or clear the search." />
                  ) : (
                    <div className="mt-8 space-y-8">
                      <div className="flex justify-end">
                        <Button variant="ghost" size="sm" onClick={selectShown}>
                          Select all shown
                        </Button>
                      </div>
                      {groups.map(([group, list]) => (
                        <section key={group} aria-label={group}>
                          <div className="flex items-baseline justify-between gap-3">
                            <h2 className="text-base font-semibold text-foreground">{group}</h2>
                            <span className="text-sm text-muted-foreground">
                              {list.filter((skill) => selected.includes(skill._id)).length} of {list.length} selected
                            </span>
                          </div>
                          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                            {list.map((skill) => (
                              <CheckboxField
                                key={skill._id}
                                label={skill.name}
                                description={skill.description}
                                checked={selected.includes(skill._id)}
                                onChange={() => toggleSkill(skill._id)}
                              />
                            ))}
                          </div>
                        </section>
                      ))}
                    </div>
                  )}

                  <div className="sticky bottom-0 mt-10 border-t border-border bg-background py-4">
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                      {selected.length > 0 ? (
                        <Button variant="ghost" onClick={() => setSelected([])}>
                          Clear selection
                        </Button>
                      ) : (
                        <span className="text-sm text-muted-foreground">New to all of these? Start with the foundation courses.</span>
                      )}
                      {selected.length === 0 ? (
                        <ButtonLink href="/courses" size="lg">
                          Start with foundation courses
                        </ButtonLink>
                      ) : (
                        <Button size="lg" loading={loadingQuiz} onClick={startCheck}>
                          Check {plural(selected.length, "skill")}
                        </Button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {step === "quiz" && currentSet && question && (
            <div className="animate-fade-in">
              <p className="text-sm text-muted-foreground">Step 2 of 2</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{skillName(currentSet.skillId)}</h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Skill {setIndex + 1} of {sets.length}, question {questionIndex + 1} of {currentSet.questions.length}
              </p>

              <div className="mt-5 flex items-center gap-3">
                <Progress value={(answeredCount / Math.max(allQuestions.length, 1)) * 100} label="Questions answered" />
                <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                  {answeredCount}/{allQuestions.length}
                </span>
              </div>

              <Card className="mt-6">
                {question.questionType === "multiple_choice" ? (
                  <fieldset>
                    <legend className="text-base font-medium leading-relaxed text-foreground">{question.questionText}</legend>
                    <div className="mt-5 space-y-2.5">
                      {question.options?.map((option) => (
                        <label
                          key={option.id}
                          className="flex cursor-pointer items-start gap-3 rounded-md border border-border bg-surface p-3.5 text-sm transition-colors hover:border-border-strong has-checked:border-primary has-checked:bg-primary-soft"
                        >
                          <input
                            type="radio"
                            name={question._id}
                            value={option.id}
                            checked={answers[question._id] === option.id}
                            onChange={() => setAnswer(question._id, option.id)}
                            className="mt-0.5 size-4 shrink-0 cursor-pointer"
                          />
                          <span className="text-foreground">{option.text}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ) : (
                  <Field label={question.questionText} htmlFor={`answer-${question._id}`}>
                    <Input
                      id={`answer-${question._id}`}
                      placeholder="Type your answer"
                      value={answers[question._id] ?? ""}
                      onChange={(event) => setAnswer(question._id, event.target.value)}
                      className="mt-2"
                    />
                  </Field>
                )}
              </Card>

              {showMissing && unansweredCount > 0 && (
                <Alert tone="warning" className="mt-4">
                  Answer every question before you submit.{" "}
                  {unansweredCount === 1 ? "1 question still needs an answer." : `${unansweredCount} questions still need an answer.`}
                </Alert>
              )}

              <div className="mt-6 flex items-center justify-between gap-3">
                <Button variant="secondary" icon={<ChevronLeft />} onClick={goPrevious} disabled={position === 1}>
                  Previous
                </Button>
                {position < allQuestions.length ? (
                  <Button onClick={goNext}>Next question</Button>
                ) : (
                  <Button onClick={submitAnswers}>Submit answers</Button>
                )}
              </div>
            </div>
          )}

          {step === "checking" && (
            <div role="status" className="flex flex-col items-center py-20 text-center">
              <Spinner className="size-7 text-primary" />
              <h1 className="mt-5 text-lg font-semibold text-foreground">Checking your answers</h1>
              <p className="mt-1 text-sm text-muted-foreground">This takes a few seconds.</p>
            </div>
          )}

          {step === "unavailable" && (
            <EmptyState
              icon={<Compass className="size-5" />}
              title="There are no check questions for these skills yet"
              description="You can start learning now. Courses that need these skills stay locked until you finish the courses that teach them."
              action={
                <>
                  <ButtonLink href="/courses">Browse courses</ButtonLink>
                  <Button variant="secondary" onClick={() => setStep("select")}>
                    Choose different skills
                  </Button>
                </>
              }
            />
          )}

          {step === "result" && result && <Result result={result} />}
        </div>
      </main>
    </div>
  );
}

function Result({ result }: { result: SkillPlacementResult }) {
  const mastered = result.verdicts.filter((verdict) => verdict.passed).length;

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        {mastered > 0 ? `You've mastered ${plural(mastered, "skill")}` : "Start with the foundation courses"}
      </h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        {mastered > 0
          ? "Courses that need these skills are now unlocked. Anything you didn't pass is taught in your courses."
          : "None of the checked skills passed this time. Your courses will teach them from the beginning."}
      </p>

      <Card padding="none" className="mt-8">
        <ul className="divide-y divide-border">
          {result.verdicts.map((verdict) => (
            <li key={verdict.skillId} className="flex items-center gap-3 px-5 py-4">
              {verdict.passed ? (
                <CheckCircle className="size-5 text-success" />
              ) : (
                <XCircle className="size-5 text-muted-foreground" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">{verdict.skillName}</p>
                <p className="text-sm text-muted-foreground">
                  {verdict.score} of {verdict.total} correct ({verdict.percentage}%)
                </p>
              </div>
              <span className={verdict.passed ? "text-sm font-medium text-success" : "text-sm text-muted-foreground"}>
                {verdict.passed ? "Mastered" : "Not yet"}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/courses" size="lg">
          See your courses
        </ButtonLink>
        <ButtonLink href="/dashboard" size="lg" variant="secondary">
          Go to dashboard
        </ButtonLink>
      </div>
    </div>
  );
}
'@

Write-Host ""
Write-Host "Batch 4 done."

# AI-BBI redesign - batch 5 of 8: student pages
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root "package.json"))) { throw "Run this from your project root (the folder with package.json)." }
$utf8 = New-Object System.Text.UTF8Encoding $false
function Write-ProjectFile([string]$RelativePath, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($full)) | Out-Null
  [System.IO.File]::WriteAllText($full, ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  wrote $RelativePath"
}
Write-Host "Batch 5: student pages"

Write-ProjectFile "components/courses/CourseThumb.tsx" @'
import { BookOpen } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

/** Course thumbnail, or a neutral placeholder when there is none. Size it with className. */
export function CourseThumb({ src, alt = "", className }: { src?: string | null; alt?: string; className?: string }) {
  return (
    <div className={cn("relative shrink-0 overflow-hidden bg-muted", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-faint-foreground">
          <BookOpen className="size-2/5 max-h-10 max-w-10" />
        </div>
      )}
    </div>
  );
}
'@

Write-ProjectFile "components/PrerequisiteChainModal.tsx" @'
"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert, Button, ButtonLink, Dialog, ErrorState, PathStep, PathSteps, Spinner } from "@/components/ui";
import { getCoursePrerequisites, type PrerequisiteChainResult } from "@/lib/api/student";

interface Props {
  courseId: string;
  courseTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

/** Shows the shortest sequence of courses that unlocks a locked course. */
export default function PrerequisiteChainModal({ courseId, courseTitle, isOpen, onClose }: Props) {
  const [data, setData] = useState<PrerequisiteChainResult | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    setData(null);
    try {
      setData(await getCoursePrerequisites(courseId));
    } catch {
      setFailed(true);
    }
  }, [courseId]);

  useEffect(() => {
    if (isOpen && courseId) load();
  }, [isOpen, courseId, load]);

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      size="lg"
      title={`How to unlock ${courseTitle}`}
      description="Complete these courses in order. Each one teaches skills this course needs."
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      {failed ? (
        <ErrorState title="The path didn't load" onRetry={load} />
      ) : !data ? (
        <div role="status" className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
          <Spinner className="text-primary" />
          Finding the shortest path
        </div>
      ) : data.alreadyEligible ? (
        <Alert tone="success" title="You can enroll now">
          You already have every skill this course needs.
        </Alert>
      ) : data.chain.length === 0 ? (
        <Alert tone="info" title="No path available yet">
          No published course teaches the missing skills right now. Check back later.
        </Alert>
      ) : (
        <PathSteps label={`Courses to complete before ${courseTitle}`}>
          {data.chain.map((step, index) => (
            <PathStep key={step.course._id} status={index === 0 ? "current" : "upcoming"}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium leading-6 text-foreground">{step.course.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">Teaches {step.unlocksSkills.map((skill) => skill.name).join(", ")}</p>
                </div>
                <ButtonLink href={`/courses/${step.course._id}`} size="sm" variant="secondary" onClick={onClose}>
                  View course
                </ButtonLink>
              </div>
            </PathStep>
          ))}
          <PathStep status="goal">
            <p className="font-medium leading-6 text-foreground">{courseTitle}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">Unlocked once you finish the courses above</p>
          </PathStep>
        </PathSteps>
      )}
    </Dialog>
  );
}
'@

Write-ProjectFile "app/(dashboard)/dashboard/page.tsx" @'
"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import StreakCard from "@/components/StreakCard";
import { CourseThumb } from "@/components/courses/CourseThumb";
import { ButtonLink, Card, EmptyState, ErrorState, PageHeader, PageLoader, Progress } from "@/components/ui";
import { BookOpen, CheckCircle } from "@/components/ui/icons";
import { getMyEnrollments, type Enrollment } from "@/lib/api/student";

type CourseSummary = { _id: string; title?: string; description?: string; thumbnail?: string };

function courseOf(enrollment: Enrollment): CourseSummary {
  const course = enrollment.courseId;
  return typeof course === "object" && course !== null ? course : { _id: course };
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [enrollments, setEnrollments] = useState<Enrollment[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setEnrollments(await getMyEnrollments());
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const firstName = session?.user?.name?.trim().split(/\s+/)[0];
  const header = <PageHeader title={firstName ? `Welcome back, ${firstName}` : "Welcome back"} description="Pick up where you left off." />;

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState
            title="Your courses didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      </>
    );
  }

  if (!enrollments) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  const active = enrollments.filter((enrollment) => enrollment.status === "ACTIVE");
  const completed = enrollments.filter((enrollment) => enrollment.status === "COMPLETED");
  const [resume, ...inProgress] = active;

  return (
    <>
      {header}

      <div className="space-y-6">
        {resume ? (
          <ResumeCard enrollment={resume} />
        ) : (
          <Card>
            <EmptyState
              icon={<BookOpen className="size-5" />}
              title={completed.length > 0 ? "Ready for your next course?" : "You haven't started a course yet"}
              description="Find a course that matches your skills and start your first lesson."
              action={<ButtonLink href="/courses">Browse courses</ButtonLink>}
            />
          </Card>
        )}
        <StreakCard />
      </div>

      {inProgress.length > 0 && (
        <section className="mt-10" aria-labelledby="in-progress-heading">
          <div className="flex items-center justify-between gap-3">
            <h2 id="in-progress-heading" className="text-lg font-semibold text-foreground">
              Also in progress
            </h2>
            <ButtonLink href="/courses" variant="ghost" size="sm">
              Browse courses
            </ButtonLink>
          </div>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {inProgress.map((enrollment) => (
              <li key={enrollment._id}>
                <CourseProgressCard enrollment={enrollment} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {completed.length > 0 && (
        <section className="mt-10" aria-labelledby="completed-heading">
          <h2 id="completed-heading" className="text-lg font-semibold text-foreground">
            Completed
          </h2>
          <Card padding="none" className="mt-4">
            <ul className="divide-y divide-border">
              {completed.map((enrollment) => {
                const course = courseOf(enrollment);
                return (
                  <li key={enrollment._id} className="flex items-center gap-3 px-5 py-3.5">
                    <CheckCircle className="size-5 text-success" />
                    <span className="min-w-0 flex-1 truncate font-medium text-foreground">{course.title ?? "Course"}</span>
                    <ButtonLink href={`/courses/${course._id}`} variant="ghost" size="sm">
                      View course
                    </ButtonLink>
                  </li>
                );
              })}
            </ul>
          </Card>
        </section>
      )}
    </>
  );
}

function ResumeCard({ enrollment }: { enrollment: Enrollment }) {
  const course = courseOf(enrollment);
  const progress = enrollment.progressPercentage ?? 0;

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="grid sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <CourseThumb src={course.thumbnail} className="aspect-video sm:aspect-auto sm:h-full" />
        <div className="flex flex-col p-5 sm:p-6">
          <p className="text-sm text-muted-foreground">Continue learning</p>
          <h2 className="mt-1 text-lg font-semibold text-foreground">{course.title ?? "Your course"}</h2>
          {course.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{course.description}</p>}
          <div className="mt-5 flex items-center gap-3">
            <Progress value={progress} label="Course progress" />
            <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{progress}%</span>
          </div>
          <div className="mt-5">
            <ButtonLink href={`/learn/${course._id}`}>Resume course</ButtonLink>
          </div>
        </div>
      </div>
    </Card>
  );
}

function CourseProgressCard({ enrollment }: { enrollment: Enrollment }) {
  const course = courseOf(enrollment);
  const progress = enrollment.progressPercentage ?? 0;

  return (
    <Card padding="none" className="flex h-full flex-col overflow-hidden">
      <CourseThumb src={course.thumbnail} className="aspect-video" />
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold leading-snug text-foreground">
          <Link href={`/learn/${course._id}`} className="hover:text-primary">
            {course.title ?? "Course"}
          </Link>
        </h3>
        <div className="mt-auto flex items-center gap-3 pt-4">
          <Progress value={progress} label={`${course.title ?? "Course"} progress`} />
          <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{progress}%</span>
        </div>
      </div>
    </Card>
  );
}
'@

Write-ProjectFile "app/(dashboard)/courses/page.tsx" @'
"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import PrerequisiteChainModal from "@/components/PrerequisiteChainModal";
import { CourseThumb } from "@/components/courses/CourseThumb";
import { Badge, Button, ButtonLink, Card, Chip, EmptyState, ErrorState, Input, PageHeader, PageLoader, Select } from "@/components/ui";
import { BookOpen, Lock, Route, Search } from "@/components/ui/icons";
import { getMyEnrollments, getStudentCoursesWithLockStatus, getStudentLevels, type CourseWithLockStatus } from "@/lib/api/student";
import { formatPrice, refField, refId } from "@/lib/utils";

type CourseState = "ready" | "locked" | "enrolled";
type Filter = "all" | CourseState;
interface LevelOption {
  _id: string;
  name: string;
  isActive?: boolean;
}

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ready", label: "Ready to start" },
  { value: "locked", label: "Locked" },
  { value: "enrolled", label: "Enrolled" },
];

export default function CoursesPage() {
  const [items, setItems] = useState<CourseWithLockStatus[] | null>(null);
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(() => new Set());
  const [levels, setLevels] = useState<LevelOption[]>([]);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [levelId, setLevelId] = useState("all");
  const [filter, setFilter] = useState<Filter>("all");
  const [unlockTarget, setUnlockTarget] = useState<{ id: string; title: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const [courses, enrollments, levelList] = await Promise.all([
        getStudentCoursesWithLockStatus(),
        getMyEnrollments(),
        getStudentLevels().catch(() => [] as LevelOption[]),
      ]);
      setItems(courses);
      setEnrolledIds(new Set(enrollments.map((enrollment) => refId(enrollment.courseId))));
      setLevels((levelList as LevelOption[]).filter((level) => level.isActive !== false));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stateOf = useCallback(
    (item: CourseWithLockStatus): CourseState => (enrolledIds.has(item.course._id) ? "enrolled" : item.locked ? "locked" : "ready"),
    [enrolledIds]
  );

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { all: 0, ready: 0, locked: 0, enrolled: 0 };
    for (const item of items ?? []) {
      result.all += 1;
      result[stateOf(item)] += 1;
    }
    return result;
  }, [items, stateOf]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (items ?? []).filter(({ course, ...rest }) => {
      if (levelId !== "all" && refId(course.levelId) !== levelId) return false;
      if (filter !== "all" && stateOf({ course, ...rest }) !== filter) return false;
      if (term && !course.title.toLowerCase().includes(term) && !(course.description ?? "").toLowerCase().includes(term)) return false;
      return true;
    });
  }, [items, query, levelId, filter, stateOf]);

  function clearFilters() {
    setQuery("");
    setLevelId("all");
    setFilter("all");
  }

  return (
    <>
      <PageHeader title="Courses" description="Courses unlock as you master the skills they need." />

      {failed ? (
        <Card>
          <ErrorState
            title="Courses didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      ) : !items ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <Card>
          <EmptyState icon={<BookOpen className="size-5" />} title="No courses yet" description="New courses appear here as soon as they're published." />
        </Card>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <Input
                type="search"
                aria-label="Search courses"
                placeholder="Search courses"
                icon={<Search />}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            {levels.length > 0 && (
              <Select aria-label="Filter by level" value={levelId} onChange={(event) => setLevelId(event.target.value)} wrapperClassName="sm:w-52">
                <option value="all">All levels</option>
                {levels.map((level) => (
                  <option key={level._id} value={level._id}>
                    {level.name}
                  </option>
                ))}
              </Select>
            )}
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {filters.map((option) => (
              <Chip key={option.value} selected={filter === option.value} count={counts[option.value]} onClick={() => setFilter(option.value)}>
                {option.label}
              </Chip>
            ))}
          </div>

          {visible.length === 0 ? (
            <Card className="mt-6">
              <EmptyState
                icon={<Search className="size-5" />}
                title="No courses match"
                description="Try another search or clear the filters."
                action={
                  <Button variant="secondary" onClick={clearFilters}>
                    Clear filters
                  </Button>
                }
              />
            </Card>
          ) : (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((item) => (
                <li key={item.course._id}>
                  <CourseCard
                    item={item}
                    state={stateOf(item)}
                    onUnlock={() => setUnlockTarget({ id: item.course._id, title: item.course.title })}
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <PrerequisiteChainModal
        courseId={unlockTarget?.id ?? ""}
        courseTitle={unlockTarget?.title ?? ""}
        isOpen={unlockTarget !== null}
        onClose={() => setUnlockTarget(null)}
      />
    </>
  );
}

function CourseCard({ item, state, onUnlock }: { item: CourseWithLockStatus; state: CourseState; onUnlock: () => void }) {
  const { course, missingSkills } = item;
  const level = refField(course.levelId, "name");

  return (
    <Card padding="none" className="flex h-full flex-col overflow-hidden">
      <CourseThumb src={course.thumbnail} className="aspect-video" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          {level && <Badge>{level}</Badge>}
          {state === "enrolled" && <Badge tone="primary">Enrolled</Badge>}
          {state === "locked" && (
            <Badge tone="warning" icon={<Lock className="size-3" />}>
              Locked
            </Badge>
          )}
        </div>

        <h2 className="mt-3 text-base font-semibold leading-snug text-foreground">
          <Link href={`/courses/${course._id}`} className="hover:text-primary">
            {course.title}
          </Link>
        </h2>
        {course.description && <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{course.description}</p>}

        {state === "locked" && missingSkills.length > 0 && (
          <p className="mt-3 text-sm text-muted-foreground">
            <span className="font-medium text-warning">Needs</span> {missingSkills.map((skill) => skill.name).join(", ")}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="text-sm font-semibold text-foreground">{formatPrice(course.price)}</span>
          {state === "enrolled" ? (
            <ButtonLink href={`/learn/${course._id}`} size="sm">
              Continue
            </ButtonLink>
          ) : state === "locked" ? (
            <Button size="sm" variant="secondary" icon={<Route />} onClick={onUnlock}>
              How to unlock
            </Button>
          ) : (
            <ButtonLink href={`/courses/${course._id}`} size="sm" variant="secondary">
              View course
            </ButtonLink>
          )}
        </div>
      </div>
    </Card>
  );
}
'@

Write-ProjectFile "app/(dashboard)/courses/[courseId]/page.tsx" @'
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { CourseThumb } from "@/components/courses/CourseThumb";
import {
  Alert,
  Badge,
  Button,
  ButtonLink,
  Card,
  CardHeader,
  ErrorState,
  PageLoader,
  PathStep,
  PathSteps,
  Progress,
  useErrorDialog,
} from "@/components/ui";
import { Award, CheckCircle, ChevronDown, ChevronLeft, Clock, FileText, ListChecks, Lock, Paperclip, PlayCircle } from "@/components/ui/icons";
import {
  enrollInCourse,
  getCourseEligibility,
  getCoursePrerequisites,
  getMyEnrollment,
  getStudentCourse,
  getStudentCourseSections,
  getStudentSectionLessons,
  initializePayment,
  type Course,
  type Enrollment,
  type EnrollmentEligibility,
  type PrerequisiteChainResult,
  type Skill,
} from "@/lib/api/student";
import { formatPrice, plural, refField } from "@/lib/utils";

interface Section {
  _id: string;
  title: string;
}

interface LessonSummary {
  _id: string;
  title: string;
  contentType?: "video" | "text" | "file";
  textContent?: string;
  estimatedDuration?: number;
  isFree?: boolean;
  assessmentId?: string;
}

interface CourseData {
  course: Course;
  enrollment: Enrollment | null;
  sections: Section[];
  lessons: Record<string, LessonSummary[]>;
  eligibility: EnrollmentEligibility | null;
  prerequisites: PrerequisiteChainResult | null;
}

function lessonIcon(type?: string) {
  if (type === "video") return PlayCircle;
  if (type === "file") return Paperclip;
  return FileText;
}

function plainPreview(markdown: string) {
  return markdown.replace(/[#>*_`~\[\]()!|-]/g, " ").replace(/\s+/g, " ").trim();
}

export default function CourseDetailsPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const router = useRouter();
  const showError = useErrorDialog();
  const [data, setData] = useState<CourseData | null>(null);
  const [failed, setFailed] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  const load = useCallback(async () => {
    try {
      const [course, enrollment, sections, eligibility, prerequisites] = await Promise.all([
        getStudentCourse(courseId),
        getMyEnrollment(courseId).catch(() => null),
        getStudentCourseSections(courseId).catch(() => [] as Section[]),
        getCourseEligibility(courseId).catch(() => null),
        getCoursePrerequisites(courseId).catch(() => null),
      ]);
      const sectionList = sections as Section[];
      const lessonLists = await Promise.all(
        sectionList.map((section) => getStudentSectionLessons(section._id).catch(() => [] as LessonSummary[]))
      );
      const lessons = Object.fromEntries(sectionList.map((section, index) => [section._id, lessonLists[index] as LessonSummary[]]));
      setData({ course, enrollment, sections: sectionList, lessons, eligibility, prerequisites });
    } catch {
      setFailed(true);
    }
  }, [courseId]);

  useEffect(() => {
    load();
  }, [load]);

  async function enroll() {
    if (!data) return;
    const { course } = data;
    setEnrolling(true);
    try {
      if (course.price > 0) {
        const payment = await initializePayment(course._id, `${window.location.origin}/learn/${course._id}`);
        if (!payment.authorization_url) throw new Error("The payment page didn't open. Try again in a moment.");
        window.location.href = payment.authorization_url;
        return;
      }
      await enrollInCourse(course._id);
      toast.success(`Enrolled in ${course.title}`);
      router.push(`/learn/${course._id}`);
    } catch (error) {
      setEnrolling(false);
      showError({ title: course.price > 0 ? "Payment didn't start" : "You weren't enrolled", error });
    }
  }

  if (failed) {
    return (
      <Card>
        <ErrorState
          title="This course didn't load"
          description="It may have been removed, or your connection dropped."
          onRetry={() => {
            setFailed(false);
            load();
          }}
        />
        <div className="-mt-6 pb-8 text-center">
          <Link href="/courses" className="text-sm font-medium text-primary hover:underline">
            Back to all courses
          </Link>
        </div>
      </Card>
    );
  }

  if (!data) return <PageLoader />;

  const { course, enrollment, sections, lessons, eligibility, prerequisites } = data;
  const enrolled = Boolean(enrollment);
  const locked = !enrolled && eligibility !== null && !eligibility.allowed;
  const missingIds = new Set((eligibility?.missingSkills ?? []).map((skill) => skill._id));
  const required = (course.requiredSkills ?? []) as Skill[];
  const granted = (course.grantedSkills ?? []) as Skill[];
  const lessonCount = sections.reduce((count, section) => count + (lessons[section._id]?.length ?? 0), 0);
  const level = refField(course.levelId, "name");
  const chain = prerequisites?.chain ?? [];
  const progress = enrollment?.progressPercentage ?? 0;

  return (
    <>
      <Link
        href="/courses"
        className="mb-6 inline-flex items-center gap-1 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft />
        All courses
      </Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
        {/* Enrollment panel: first on phones, right column on desktop */}
        <aside className="lg:col-start-2 lg:row-start-1">
          <Card padding="none" className="overflow-hidden lg:sticky lg:top-24">
            <CourseThumb src={course.thumbnail} className="aspect-video" />
            <div className="space-y-4 p-5">
              <p className="text-xl font-semibold text-foreground">{formatPrice(course.price)}</p>

              {enrolled ? (
                <>
                  <div className="flex items-center gap-3">
                    <Progress value={progress} label="Course progress" />
                    <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{progress}%</span>
                  </div>
                  <ButtonLink href={`/learn/${course._id}`} fullWidth size="lg">
                    {progress > 0 ? "Continue learning" : "Start learning"}
                  </ButtonLink>
                </>
              ) : locked ? (
                <>
                  <Alert tone="warning" title="Locked">
                    Master {plural(missingIds.size, "more skill")} to enroll.
                  </Alert>
                  {chain.length > 0 && (
                    <ButtonLink href="#unlock" variant="secondary" fullWidth>
                      See how to unlock
                    </ButtonLink>
                  )}
                </>
              ) : (
                <>
                  <Button fullWidth size="lg" loading={enrolling} onClick={enroll}>
                    {course.price > 0 ? `Enroll for ${formatPrice(course.price)}` : "Enroll for free"}
                  </Button>
                  {required.length > 0 && <p className="text-sm text-muted-foreground">You have every skill this course needs.</p>}
                </>
              )}

              <ul className="space-y-1.5 border-t border-border pt-4 text-sm text-muted-foreground">
                <li>{plural(lessonCount, "lesson")}</li>
                <li>{plural(sections.length, "section")}</li>
              </ul>
            </div>
          </Card>
        </aside>

        <div className="min-w-0 space-y-10 lg:col-start-1 lg:row-start-1">
          <header>
            <div className="flex flex-wrap items-center gap-2">
              {level && <Badge>{level}</Badge>}
              {enrolled && <Badge tone="primary">Enrolled</Badge>}
              {locked && (
                <Badge tone="warning" icon={<Lock className="size-3" />}>
                  Locked
                </Badge>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">{course.title}</h1>
            {course.description && <p className="mt-3 max-w-2xl text-base text-muted-foreground">{course.description}</p>}
          </header>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card padding="sm">
              <h2 className="text-sm font-semibold text-foreground">Skills you need</h2>
              {required.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">None. Anyone can take this course.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {required.map((skill) => {
                    const missing = missingIds.has(skill._id);
                    return (
                      <li key={skill._id} className="flex items-center gap-2 text-sm">
                        {missing ? <Lock className="text-warning" /> : <CheckCircle className="text-success" />}
                        <span className="text-foreground">{skill.name}</span>
                        <span className="sr-only">{missing ? "(not mastered yet)" : "(mastered)"}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
            <Card padding="sm">
              <h2 className="text-sm font-semibold text-foreground">Skills you&apos;ll learn</h2>
              {granted.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">No skills are linked to this course yet.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {granted.map((skill) => (
                    <li key={skill._id} className="flex items-center gap-2 text-sm">
                      <Award className="text-primary" />
                      <span className="text-foreground">{skill.name}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {locked && (
            <section id="unlock" className="scroll-mt-24">
              {chain.length > 0 ? (
                <Card>
                  <CardHeader title="How to unlock this course" description="Complete these courses in order. Each one teaches skills you're missing." />
                  <PathSteps className="mt-6" label="Courses to complete first">
                    {chain.map((step, index) => (
                      <PathStep key={step.course._id} status={index === 0 ? "current" : "upcoming"}>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <p className="font-medium leading-6 text-foreground">{step.course.title}</p>
                            <p className="mt-0.5 text-sm text-muted-foreground">
                              Teaches {step.unlocksSkills.map((skill) => skill.name).join(", ")}
                            </p>
                          </div>
                          <ButtonLink href={`/courses/${step.course._id}`} size="sm" variant="secondary">
                            View course
                          </ButtonLink>
                        </div>
                      </PathStep>
                    ))}
                    <PathStep status="goal">
                      <p className="font-medium leading-6 text-foreground">{course.title}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">Unlocked once you finish the courses above</p>
                    </PathStep>
                  </PathSteps>
                </Card>
              ) : (
                <Alert tone="info" title="No path available yet">
                  No published course teaches the missing skills right now. Check back later.
                </Alert>
              )}
            </section>
          )}

          <section aria-labelledby="content-heading">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="content-heading" className="text-lg font-semibold text-foreground">
                Course content
              </h2>
              <span className="text-sm text-muted-foreground">
                {plural(lessonCount, "lesson")} in {plural(sections.length, "section")}
              </span>
            </div>

            {sections.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">Lessons for this course haven&apos;t been published yet.</p>
            ) : (
              <div className="mt-4 divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
                {sections.map((section, index) => {
                  const sectionLessons = lessons[section._id] ?? [];
                  return (
                    <details key={section._id} className="group" open={index === 0}>
                      <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4 hover:bg-muted/50 [&::-webkit-details-marker]:hidden">
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium text-foreground">{section.title}</span>
                          <span className="block text-sm text-muted-foreground">{plural(sectionLessons.length, "lesson")}</span>
                        </span>
                        <ChevronDown className="size-5 text-muted-foreground transition-transform group-open:rotate-180" />
                      </summary>
                      {sectionLessons.length === 0 ? (
                        <p className="border-t border-border px-5 py-4 text-sm text-muted-foreground">No lessons in this section yet.</p>
                      ) : (
                        <ul className="divide-y divide-border border-t border-border">
                          {sectionLessons.map((lesson) => {
                            const Icon = lessonIcon(lesson.contentType);
                            const preview = lesson.contentType === "text" && lesson.textContent ? plainPreview(lesson.textContent) : "";
                            return (
                              <li key={lesson._id} className="flex items-start gap-3 px-5 py-3.5">
                                <Icon className="mt-0.5 size-[18px] text-muted-foreground" />
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium text-foreground">{lesson.title}</p>
                                  {preview && <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{preview}</p>}
                                </div>
                                <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                                  {lesson.isFree && <Badge tone="success">Free preview</Badge>}
                                  {lesson.assessmentId && (
                                    <Badge icon={<ListChecks className="size-3" />}>Quiz</Badge>
                                  )}
                                  {lesson.estimatedDuration ? (
                                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                      <Clock className="size-3.5" />
                                      {lesson.estimatedDuration} min
                                    </span>
                                  ) : null}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </details>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
'@

Write-ProjectFile "app/(dashboard)/payments/page.tsx" @'
"use client";

import { useCallback, useEffect, useState } from "react";
import { CourseThumb } from "@/components/courses/CourseThumb";
import { Badge, ButtonLink, Card, EmptyState, ErrorState, PageHeader, PageLoader, Stat, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { CreditCard, Wallet } from "@/components/ui/icons";
import { getMyPayments, type Payment } from "@/lib/api/student";
import { formatDate, formatMoney, refField } from "@/lib/utils";

export default function StudentPaymentsPage() {
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setPayments(await getMyPayments());
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const header = <PageHeader title="Payments" description="Your course purchases and their payment references." />;

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState
            title="Payments didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      </>
    );
  }

  if (!payments) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  const successful = payments.filter((payment) => payment.status === "success");
  const total = successful.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <>
      {header}

      {payments.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CreditCard className="size-5" />}
            title="No payments yet"
            description="When you buy a paid course, the payment appears here."
            action={<ButtonLink href="/courses">Browse courses</ButtonLink>}
          />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
            <Stat label="Total spent" value={formatMoney(total)} icon={<Wallet />} />
            <Stat label="Successful payments" value={successful.length} icon={<CreditCard />} />
          </div>

          <Table className="mt-8">
            <THead>
              <tr>
                <TH>Course</TH>
                <TH>Reference</TH>
                <TH>Date</TH>
                <TH align="right">Amount</TH>
                <TH>Status</TH>
              </tr>
            </THead>
            <TBody>
              {payments.map((payment) => {
                const title = refField(payment.courseId, "title") ?? "Course";
                const paid = payment.status === "success";
                return (
                  <TR key={payment._id}>
                    <TD>
                      <div className="flex items-center gap-3">
                        <CourseThumb src={refField(payment.courseId, "thumbnail")} className="size-10 rounded-md" />
                        <span className="min-w-0 truncate font-medium text-foreground">{title}</span>
                      </div>
                    </TD>
                    <TD label="Reference">
                      <span className="break-all font-mono text-xs text-muted-foreground">{payment.reference}</span>
                    </TD>
                    <TD label="Date">
                      <span className="whitespace-nowrap text-muted-foreground">{formatDate(payment.createdAt)}</span>
                    </TD>
                    <TD label="Amount" align="right">
                      <span className="font-semibold tabular-nums text-foreground">{formatMoney(payment.amount)}</span>
                    </TD>
                    <TD label="Status">
                      <Badge tone={paid ? "success" : "danger"} dot>
                        {paid ? "Paid" : "Failed"}
                      </Badge>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        </>
      )}
    </>
  );
}
'@

Write-ProjectFile "app/(dashboard)/profile/page.tsx" @'
"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  Field,
  Input,
  PageHeader,
  PageLoader,
  Stat,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  useErrorDialog,
} from "@/components/ui";
import { Check, Copy, Flame, Gift, Share, TrendingUp, Wallet } from "@/components/ui/icons";
import { getMyProfile } from "@/lib/api/referral";
import { siteConfig } from "@/lib/site-config";
import { formatDate, formatMoney, plural } from "@/lib/utils";

type Profile = Awaited<ReturnType<typeof getMyProfile>>;

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setProfile(await getMyProfile());
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const header = <PageHeader title="Profile" description="Your account, streak and referral rewards." />;

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState
            title="Your profile didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      </>
    );
  }

  if (!profile) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  const { user, referralCode, referralLink, rewardSummary } = profile;
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  const percent = siteConfig.referralRewardPercent;
  const streak = user.streakCount ?? 0;
  const bestStreak = Math.max(user.longestStreak ?? 0, streak);

  return (
    <>
      {header}

      <Card className="flex items-center gap-4">
        <Avatar name={fullName} email={user.email} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-foreground">{fullName || user.email}</p>
          {fullName && <p className="truncate text-sm text-muted-foreground">{user.email}</p>}
        </div>
      </Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Current streak" value={plural(streak, "day")} icon={<Flame />} />
        <Stat label="Best streak" value={plural(bestStreak, "day")} icon={<TrendingUp />} />
        <Stat label="Total earned" value={formatMoney(rewardSummary.totalEarned)} icon={<Wallet />} tone="success" />
        <Stat label="Rewards" value={rewardSummary.rewardCount} icon={<Gift />} />
      </div>

      <Card className="mt-6">
        <CardHeader title="Invite friends" description={`You earn ${percent}% of a friend's first course purchase.`} />
        {referralCode ? (
          <>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <CopyField id="referral-code" label="Referral code" value={referralCode} mono />
              {referralLink && <CopyField id="referral-link" label="Referral link" value={referralLink} />}
            </div>
            <ol className="mt-6 grid gap-4 border-t border-border pt-5 text-sm sm:grid-cols-3">
              {["Share your code or link.", "Your friend signs up and buys a course.", `You receive ${percent}% of what they paid.`].map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary">{index + 1}</span>
                  <span className="pt-0.5 text-muted-foreground">{step}</span>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <Alert tone="info" className="mt-5">
            Your referral code appears here once your account setup is complete.
          </Alert>
        )}
      </Card>

      <section className="mt-10" aria-labelledby="rewards-heading">
        <h2 id="rewards-heading" className="text-lg font-semibold text-foreground">
          Reward history
        </h2>
        {rewardSummary.rewards.length === 0 ? (
          <Card className="mt-4">
            <EmptyState
              icon={<Gift className="size-5" />}
              title="No rewards yet"
              description={`Share your referral link. When a friend buys their first course, you earn ${percent}% and it shows here.`}
            />
          </Card>
        ) : (
          <Table className="mt-4">
            <THead>
              <tr>
                <TH>Type</TH>
                <TH>Details</TH>
                <TH>Date</TH>
                <TH align="right">Amount</TH>
              </tr>
            </THead>
            <TBody>
              {rewardSummary.rewards.map((reward) => {
                const referred = reward.referredUserId && typeof reward.referredUserId === "object" ? reward.referredUserId : null;
                const referredName = referred ? [referred.firstName, referred.lastName].filter(Boolean).join(" ") || referred.email : "";
                return (
                  <TR key={reward._id}>
                    <TD>
                      {reward.type === "referral" ? (
                        <Badge tone="primary" icon={<Share className="size-3" />}>
                          Referral
                        </Badge>
                      ) : (
                        <Badge icon={<Flame className="size-3" />}>Daily login</Badge>
                      )}
                    </TD>
                    <TD label="Details">
                      <span className="text-foreground">{referred ? `Referred ${referredName}` : reward.description}</span>
                    </TD>
                    <TD label="Date">
                      <span className="whitespace-nowrap text-muted-foreground">{formatDate(reward.createdAt)}</span>
                    </TD>
                    <TD label="Amount" align="right">
                      <span className="font-semibold tabular-nums text-success">{formatMoney(reward.amount)}</span>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        )}
      </section>
    </>
  );
}

function CopyField({ id, label, value, mono = false }: { id: string; label: string; value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);
  const showError = useErrorDialog();

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(`${label} copied`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showError({ title: "Couldn't copy", message: "Select the text and copy it yourself." });
    }
  }

  return (
    <Field label={label} htmlFor={id}>
      <div className="flex gap-2">
        <Input id={id} readOnly value={value} onFocus={(event) => event.target.select()} className={mono ? "font-mono tracking-widest" : undefined} />
        <Button variant="secondary" icon={copied ? <Check /> : <Copy />} onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </Field>
  );
}
'@

Write-Host ""
Write-Host "Batch 5 done."

# AI-BBI redesign - batch 6 of 8: lesson player and quiz player
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root "package.json"))) { throw "Run this from your project root (the folder with package.json)." }
$utf8 = New-Object System.Text.UTF8Encoding $false
function Write-ProjectFile([string]$RelativePath, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($full)) | Out-Null
  [System.IO.File]::WriteAllText($full, ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  wrote $RelativePath"
}
Write-Host "Batch 6: lesson player and quiz player"

Write-ProjectFile "app/(dashboard)/learn/[courseId]/page.tsx" @'
"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import QuizPlayer from "@/components/QuizPlayer";
import { useTheme } from "@/components/theme/use-theme";
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  Dialog,
  EmptyState,
  ErrorState,
  IconButton,
  PageLoader,
  PathStep,
  PathSteps,
  Progress,
  Skeleton,
  Spinner,
  buttonClasses,
  useErrorDialog,
} from "@/components/ui";
import { BookOpen, Check, CheckCircle, ChevronLeft, Clock, Download, FileText, ListChecks, Lock, Paperclip, PlayCircle } from "@/components/ui/icons";
import {
  getMyEnrollment,
  getStudentCourse,
  getStudentCourseSections,
  getStudentSectionLessons,
  markLessonComplete,
  verifyEnrollment,
  type Course,
  type Enrollment,
} from "@/lib/api/student";
import { siteConfig } from "@/lib/site-config";
import { cn, errorMessage, plural } from "@/lib/utils";

const MarkdownViewer = dynamic(() => import("@uiw/react-md-editor").then((mod) => mod.default.Markdown), {
  ssr: false,
  loading: () => (
    <div className="space-y-3">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  ),
});

interface Section {
  _id: string;
  title: string;
}

interface Lesson {
  _id: string;
  title: string;
  contentType: "video" | "text" | "file";
  videoUrl?: string;
  textContent?: string;
  fileUrl?: string;
  estimatedDuration?: number;
  assessmentId?: string;
}

const typeLabels: Record<Lesson["contentType"], string> = { video: "Video", text: "Reading", file: "Resource" };
const typeIcons = { video: PlayCircle, text: FileText, file: Paperclip };

function fileNameFrom(url: string) {
  const last = url.split("/").pop()?.split("?")[0] ?? "";
  try {
    return decodeURIComponent(last) || "Lesson file";
  } catch {
    return last || "Lesson file";
  }
}

export default function LearnPage({ params }: { params: Promise<{ courseId: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <LearnContent params={params} />
    </Suspense>
  );
}

function LearnContent({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const showError = useErrorDialog();
  const { theme } = useTheme();

  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [lessonsMap, setLessonsMap] = useState<Record<string, Lesson[]>>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [status, setStatus] = useState<"verifying" | "loading" | "ready" | "failed">("loading");
  const [marking, setMarking] = useState(false);
  const [quizPassed, setQuizPassed] = useState<Set<string>>(() => new Set());
  const [syllabusOpen, setSyllabusOpen] = useState(false);
  const startedFor = useRef<string | null>(null);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const [courseData, enrollmentData, sectionData] = await Promise.all([
        getStudentCourse(courseId),
        getMyEnrollment(courseId),
        getStudentCourseSections(courseId),
      ]);
      if (!enrollmentData) {
        showError({ title: "You're not enrolled in this course", message: "Enroll from the course page to start learning." });
        router.replace(`/courses/${courseId}`);
        return;
      }
      const sectionList = sectionData as Section[];
      const lists = await Promise.all(sectionList.map((section) => getStudentSectionLessons(section._id).catch(() => [])));
      const map: Record<string, Lesson[]> = Object.fromEntries(sectionList.map((section, index) => [section._id, lists[index] as Lesson[]]));
      const ordered = sectionList.flatMap((section) => map[section._id] ?? []);
      const done = new Set(enrollmentData.completedLessons ?? []);

      setCourse(courseData);
      setEnrollment(enrollmentData);
      setSections(sectionList);
      setLessonsMap(map);
      // Open at the first unfinished lesson
      setActiveId((ordered.find((item) => !done.has(item._id)) ?? ordered[0])?._id ?? null);
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  }, [courseId, router, showError]);

  useEffect(() => {
    if (startedFor.current === courseId) return;
    startedFor.current = courseId;

    const reference = searchParams.get("reference") ?? searchParams.get("trxref");
    if (!reference) {
      load();
      return;
    }

    // Returning from the payment page: confirm the payment first.
    (async () => {
      setStatus("verifying");
      try {
        await verifyEnrollment(courseId, reference);
        toast.success("Payment confirmed. Welcome to the course.");
        router.replace(`/learn/${courseId}`);
        await load();
      } catch (error) {
        showError({
          title: "Your payment wasn't confirmed",
          message: `${errorMessage(error)} If you were charged, email ${siteConfig.contactEmail} with reference ${reference}.`,
        });
        router.replace(`/courses/${courseId}`);
      }
    })();
  }, [courseId, load, router, searchParams, showError]);

  const ordered = useMemo(() => sections.flatMap((section) => lessonsMap[section._id] ?? []), [sections, lessonsMap]);
  const completed = useMemo(() => new Set(enrollment?.completedLessons ?? []), [enrollment]);

  const handleQuizPassed = useCallback((lessonId: string) => {
    setQuizPassed((current) => (current.has(lessonId) ? current : new Set(current).add(lessonId)));
  }, []);

  if (status === "verifying") {
    return (
      <div role="status" className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-20 text-center">
        <Spinner className="size-7 text-primary" />
        <p className="text-lg font-semibold text-foreground">Confirming your payment</p>
        <p className="text-sm text-muted-foreground">Keep this page open. It only takes a moment.</p>
      </div>
    );
  }

  if (status === "loading") return <PageLoader label="Loading your course" />;

  if (status === "failed" || !course || !enrollment) {
    return (
      <div className="page-width py-10">
        <Card>
          <ErrorState title="This course didn't load" onRetry={load} />
        </Card>
      </div>
    );
  }

  if (ordered.length === 0) {
    return (
      <div className="page-width py-10">
        <Card>
          <EmptyState
            icon={<BookOpen className="size-5" />}
            title="This course has no lessons yet"
            description="Lessons appear here as soon as they're published."
            action={<ButtonLink href="/dashboard" variant="secondary">Back to dashboard</ButtonLink>}
          />
        </Card>
      </div>
    );
  }

  const activeIndex = ordered.findIndex((item) => item._id === activeId);
  const lesson = activeIndex >= 0 ? ordered[activeIndex] : ordered[0];
  const previous = activeIndex > 0 ? ordered[activeIndex - 1] : null;
  const next = activeIndex >= 0 && activeIndex < ordered.length - 1 ? ordered[activeIndex + 1] : null;
  const completedCount = ordered.filter((item) => completed.has(item._id)).length;
  const progress = enrollment.progressPercentage ?? Math.round((completedCount / ordered.length) * 100);
  const courseDone = enrollment.status === "COMPLETED" || completedCount === ordered.length;
  const firstUnfinished = ordered.find((item) => !completed.has(item._id)) ?? null;
  const section = sections.find((item) => (lessonsMap[item._id] ?? []).some((entry) => entry._id === lesson._id));

  const isComplete = completed.has(lesson._id);
  const isGated = Boolean(lesson.assessmentId) && !isComplete && !quizPassed.has(lesson._id);

  function select(target: Lesson) {
    setActiveId(target._id);
    setSyllabusOpen(false);
    window.scrollTo({ top: 0 });
  }

  async function markComplete() {
    setMarking(true);
    try {
      const updated = await markLessonComplete(courseId, lesson._id);
      setEnrollment(updated);
      toast.success("Lesson complete");
    } catch (error) {
      showError({ title: "Your progress wasn't saved", error, actionLabel: "Try again", onAction: markComplete });
    } finally {
      setMarking(false);
    }
  }

  const syllabus = (
    <Syllabus sections={sections} lessonsMap={lessonsMap} completed={completed} activeId={lesson._id} onSelect={select} />
  );

  const progressSummary = (
    <div className="flex items-center gap-3">
      <Progress value={progress} label="Course progress" />
      <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{progress}%</span>
    </div>
  );

  const TypeIcon = typeIcons[lesson.contentType] ?? FileText;
  const hasContent = Boolean(
    (lesson.contentType === "video" && lesson.videoUrl) || lesson.textContent || (lesson.contentType === "file" && lesson.fileUrl)
  );

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {/* Syllabus on desktop */}
      <aside className="hidden w-80 shrink-0 flex-col border-r border-border bg-surface lg:sticky lg:top-16 lg:flex lg:h-[calc(100dvh-4rem)] lg:self-start">
        <div className="border-b border-border p-5">
          <Link href={`/courses/${course._id}`} className="line-clamp-2 font-semibold text-foreground hover:text-primary">
            {course.title}
          </Link>
          <p className="mt-1 text-sm text-muted-foreground">
            {completedCount} of {plural(ordered.length, "lesson")} complete
          </p>
          <div className="mt-3">{progressSummary}</div>
        </div>
        <div className="scroll-area flex-1 px-5 py-5">{syllabus}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Course bar on phones and tablets */}
        <div className="sticky top-16 z-10 flex items-center gap-3 border-b border-border bg-surface px-4 py-3 sm:px-6 lg:hidden">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">{course.title}</p>
            <p className="text-xs text-muted-foreground">
              {completedCount} of {plural(ordered.length, "lesson")} complete
            </p>
          </div>
          <Button variant="secondary" size="sm" icon={<ListChecks />} onClick={() => setSyllabusOpen(true)}>
            Lessons
          </Button>
        </div>

        <article className="flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
          <div className="mx-auto max-w-3xl">
            {section && <p className="text-sm text-muted-foreground">{section.title}</p>}
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{lesson.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <TypeIcon />
                {typeLabels[lesson.contentType] ?? "Lesson"}
              </span>
              {lesson.estimatedDuration ? (
                <span className="inline-flex items-center gap-1.5">
                  <Clock />
                  {lesson.estimatedDuration} min
                </span>
              ) : null}
              <span>
                Lesson {activeIndex + 1} of {ordered.length}
              </span>
            </div>

            <div className="mt-8 space-y-8">
              {lesson.contentType === "video" && lesson.videoUrl && (
                <video
                  key={lesson._id}
                  src={lesson.videoUrl}
                  controls
                  controlsList="nodownload"
                  className="aspect-video w-full rounded-lg border border-border bg-black"
                />
              )}

              {lesson.textContent && (
                <div className="lesson-content" data-color-mode={theme}>
                  <MarkdownViewer source={lesson.textContent} style={{ backgroundColor: "transparent" }} />
                </div>
              )}

              {lesson.contentType === "file" && lesson.fileUrl && (
                <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <span className="grid size-11 shrink-0 place-items-center rounded-md bg-primary-soft text-primary">
                    <Paperclip className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">{fileNameFrom(lesson.fileUrl)}</p>
                    <p className="text-sm text-muted-foreground">Resource for this lesson</p>
                  </div>
                  <a href={lesson.fileUrl} target="_blank" rel="noreferrer" download className={buttonClasses({ variant: "secondary" })}>
                    <Download />
                    Download
                  </a>
                </Card>
              )}

              {!hasContent && <Alert tone="info">This lesson doesn&apos;t have any content yet.</Alert>}

              {lesson.assessmentId && (
                <QuizPlayer key={lesson.assessmentId} assessmentId={lesson.assessmentId} onPassed={() => handleQuizPassed(lesson._id)} />
              )}

              {courseDone && !next && (
                <Alert tone="success" title="You've finished this course">
                  Every lesson is complete. Your new skills now count towards other courses.
                </Alert>
              )}
            </div>
          </div>
        </article>

        {/* Completion bar */}
        <div className="sticky bottom-0 z-10 border-t border-border bg-surface">
          <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 sm:px-8 lg:px-0">
            <div className="min-w-0 flex-1 text-sm">
              {isComplete ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-success">
                  <CheckCircle />
                  Completed
                </span>
              ) : isGated ? (
                <span className="inline-flex items-center gap-1.5 text-warning">
                  <Lock />
                  Pass the quiz to complete
                </span>
              ) : (
                <span className="hidden text-muted-foreground sm:inline">Finished this lesson?</span>
              )}
            </div>

            <IconButton label="Previous lesson" icon={<ChevronLeft />} variant="secondary" disabled={!previous} onClick={() => previous && select(previous)} />

            {!isComplete && !isGated ? (
              <Button icon={<Check />} loading={marking} onClick={markComplete}>
                Mark complete
              </Button>
            ) : next ? (
              <Button onClick={() => select(next)}>Next lesson</Button>
            ) : firstUnfinished && firstUnfinished._id !== lesson._id ? (
              <Button onClick={() => select(firstUnfinished)}>Next unfinished lesson</Button>
            ) : (
              <ButtonLink href="/dashboard">Back to dashboard</ButtonLink>
            )}
          </div>
        </div>
      </div>

      {/* Syllabus drawer on phones and tablets */}
      <Dialog open={syllabusOpen} onClose={() => setSyllabusOpen(false)} placement="right" size="sm" title="Lessons" description={progressSummary}>
        {syllabus}
      </Dialog>
    </div>
  );
}

interface SyllabusProps {
  sections: Section[];
  lessonsMap: Record<string, Lesson[]>;
  completed: Set<string>;
  activeId: string;
  onSelect: (lesson: Lesson) => void;
}

/** The course as a skill path: done, current and upcoming lessons. */
function Syllabus({ sections, lessonsMap, completed, activeId, onSelect }: SyllabusProps) {
  return (
    <div className="space-y-7">
      {sections.map((section) => {
        const list = lessonsMap[section._id] ?? [];
        if (list.length === 0) return null;
        const doneInSection = list.filter((item) => completed.has(item._id)).length;
        return (
          <section key={section._id} aria-label={section.title}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-semibold text-foreground">{section.title}</h2>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {doneInSection}/{list.length}
              </span>
            </div>
            <PathSteps className="mt-3">
              {list.map((item) => {
                const active = item._id === activeId;
                const Icon = typeIcons[item.contentType] ?? FileText;
                return (
                  <PathStep key={item._id} size="sm" status={completed.has(item._id) ? "done" : active ? "current" : "upcoming"}>
                    <button
                      type="button"
                      onClick={() => onSelect(item)}
                      aria-current={active ? "step" : undefined}
                      className={cn(
                        "w-full rounded-sm text-left text-sm leading-5 transition-colors",
                        active ? "font-semibold text-primary" : "text-foreground hover:text-primary"
                      )}
                    >
                      {item.title}
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-normal text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Icon className="size-3.5" />
                          {typeLabels[item.contentType] ?? "Lesson"}
                        </span>
                        {item.estimatedDuration ? <span>{item.estimatedDuration} min</span> : null}
                        {item.assessmentId && (
                          <span className="inline-flex items-center gap-1">
                            <ListChecks className="size-3.5" />
                            Quiz
                          </span>
                        )}
                      </span>
                    </button>
                  </PathStep>
                );
              })}
            </PathSteps>
          </section>
        );
      })}
    </div>
  );
}
'@

Write-ProjectFile "components/QuizPlayer.tsx" @'
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Alert, Badge, Button, Card, ErrorState, Input, Progress, Spinner, useErrorDialog } from "@/components/ui";
import { CheckCircle, ChevronLeft, Info, ListChecks, RefreshCw, XCircle } from "@/components/ui/icons";
import {
  getQuizAttempts,
  getStudentQuiz,
  submitQuiz,
  type QuizAttempt,
  type QuizAttemptResult,
  type QuizData,
  type QuizQuestion,
} from "@/lib/api/quiz";
import { cn, formatDate, plural } from "@/lib/utils";

type Phase = "loading" | "error" | "intro" | "taking" | "results" | "passed" | "empty" | "unavailable";

interface QuizPlayerProps {
  assessmentId: string;
  /** Called when the lesson no longer needs to wait for this quiz */
  onPassed?: () => void;
}

function answerLabel(question: QuizQuestion | undefined, value: string) {
  if (!value) return "No answer";
  if (question?.questionType === "true_false") return value === "true" ? "True" : value === "false" ? "False" : value;
  return question?.options?.find((option) => option.id === value)?.text ?? value;
}

export default function QuizPlayer({ assessmentId, onPassed }: QuizPlayerProps) {
  const showError = useErrorDialog();

  // Keep the latest callback without reloading the quiz every time the parent re-renders.
  const onPassedRef = useRef(onPassed);
  useEffect(() => {
    onPassedRef.current = onPassed;
  });

  const [phase, setPhase] = useState<Phase>("loading");
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showMissing, setShowMissing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const load = useCallback(async () => {
    setPhase("loading");
    try {
      const [quizData, attemptList] = await Promise.all([getStudentQuiz(assessmentId), getQuizAttempts(assessmentId)]);
      const history = attemptList ?? [];
      if (!quizData) {
        onPassedRef.current?.();
        setPhase("unavailable");
        return;
      }
      setQuiz(quizData);
      setAttempts(history);
      if (!quizData.questions || quizData.questions.length === 0) {
        onPassedRef.current?.();
        setPhase("empty");
        return;
      }
      if (!quizData.isRequired) onPassedRef.current?.();
      if (history.some((attempt) => attempt.passed)) {
        onPassedRef.current?.();
        setPhase("passed");
        return;
      }
      setPhase("intro");
    } catch {
      setPhase("error");
    }
  }, [assessmentId]);

  useEffect(() => {
    load();
  }, [load]);

  function start() {
    setAnswers({});
    setIndex(0);
    setShowMissing(false);
    setResult(null);
    setShowHistory(false);
    setPhase("taking");
  }

  async function submit() {
    if (!quiz) return;
    const firstMissing = quiz.questions.findIndex((question) => !(answers[question._id] ?? "").trim());
    if (firstMissing !== -1) {
      setShowMissing(true);
      setIndex(firstMissing);
      return;
    }
    setSubmitting(true);
    try {
      const response = await submitQuiz(assessmentId, {
        answers: quiz.questions.map((question) => ({ questionId: question._id, answer: answers[question._id] ?? "" })),
      });
      setResult(response);
      setAttempts(await getQuizAttempts(assessmentId));
      setPhase("results");
      if (response.passed) {
        toast.success("Quiz passed");
        onPassedRef.current?.();
      }
    } catch (error) {
      showError({ title: "Your answers weren't submitted", error, actionLabel: "Try again", onAction: submit });
    } finally {
      setSubmitting(false);
    }
  }

  if (phase === "unavailable") return null;

  if (phase === "loading") {
    return (
      <Card className="flex items-center gap-3 text-sm text-muted-foreground">
        <Spinner className="text-primary" />
        Loading the quiz
      </Card>
    );
  }

  if (phase === "error") {
    return (
      <Card>
        <ErrorState title="The quiz didn't load" onRetry={load} />
      </Card>
    );
  }

  if (phase === "empty") {
    return (
      <Alert tone="info" title="No quiz questions yet">
        You can complete this lesson without a quiz.
      </Alert>
    );
  }

  if (!quiz) return null;
  const title = quiz.title || "Lesson quiz";
  const total = quiz.questions.length;

  if (phase === "passed") {
    const best = attempts.reduce((highest, attempt) => Math.max(highest, attempt.percentage), 0);
    return (
      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-success-soft text-success">
          <CheckCircle className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-foreground">Quiz passed</h2>
          <p className="text-sm text-muted-foreground">
            Best score {best}%. Pass mark {quiz.passMark}%.
          </p>
        </div>
        <Button variant="secondary" icon={<RefreshCw />} onClick={start}>
          Retake quiz
        </Button>
      </Card>
    );
  }

  if (phase === "intro") {
    return (
      <Card>
        <div className="flex items-start gap-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
            <ListChecks className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold text-foreground">{title}</h2>
              <Badge tone={quiz.isRequired ? "warning" : "neutral"}>{quiz.isRequired ? "Required" : "Optional"}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{quiz.instructions || "Check your understanding of this lesson."}</p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <li>{plural(total, "question")}</li>
              <li>Pass mark {quiz.passMark}%</li>
              {attempts.length > 0 && <li>{plural(attempts.length, "attempt")} so far</li>}
            </ul>
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <Button onClick={start}>Start quiz</Button>
        </div>
      </Card>
    );
  }

  if (phase === "taking") {
    const question = quiz.questions[index] ?? quiz.questions[0];
    const isAnswered = (id: string) => (answers[id] ?? "").trim() !== "";
    const answered = quiz.questions.filter((item) => isAnswered(item._id)).length;
    const unanswered = total - answered;

    return (
      <Card padding="none">
        <div className="border-b border-border p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-foreground">{title}</h2>
            <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
              Question {index + 1} of {total}
            </span>
          </div>
          <Progress value={(answered / total) * 100} label="Questions answered" className="mt-3" />
          <nav aria-label="Questions" className="mt-3 flex flex-wrap gap-1.5">
            {quiz.questions.map((item, itemIndex) => (
              <button
                key={item._id}
                type="button"
                onClick={() => setIndex(itemIndex)}
                aria-current={itemIndex === index ? "step" : undefined}
                aria-label={`Question ${itemIndex + 1}${isAnswered(item._id) ? ", answered" : ""}`}
                className={cn(
                  "grid size-8 place-items-center rounded-md text-xs font-semibold tabular-nums transition-colors",
                  itemIndex === index
                    ? "bg-primary text-primary-foreground"
                    : isAnswered(item._id)
                      ? "bg-primary-soft text-primary"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                {itemIndex + 1}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-5">
          {index === 0 && quiz.instructions && <p className="mb-4 text-sm text-muted-foreground">{quiz.instructions}</p>}
          <QuestionInput
            question={question}
            value={answers[question._id] ?? ""}
            onChange={(value) => setAnswers((current) => ({ ...current, [question._id]: value }))}
          />
          {showMissing && unanswered > 0 && (
            <Alert tone="warning" className="mt-4">
              Answer every question before you submit.{" "}
              {unanswered === 1 ? "1 question still needs an answer." : `${unanswered} questions still need an answer.`}
            </Alert>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border p-4">
          <Button variant="secondary" icon={<ChevronLeft />} disabled={index === 0} onClick={() => setIndex((value) => value - 1)}>
            Previous
          </Button>
          {index < total - 1 ? (
            <Button onClick={() => setIndex((value) => value + 1)}>Next question</Button>
          ) : (
            <Button loading={submitting} onClick={submit}>
              Submit answers
            </Button>
          )}
        </div>
      </Card>
    );
  }

  if (phase === "results" && result) {
    return (
      <Card padding="none" className="overflow-hidden">
        <div
          className={cn(
            "flex items-center gap-4 border-b p-5",
            result.passed ? "border-success/25 bg-success-soft" : "border-warning/30 bg-warning-soft"
          )}
        >
          <span className={cn("text-2xl font-semibold tabular-nums", result.passed ? "text-success" : "text-warning")}>{result.percentage}%</span>
          <div>
            <h2 className="font-semibold text-foreground">{result.passed ? "You passed" : "Not passed yet"}</h2>
            <p className="text-sm text-muted-foreground">
              {result.score} of {result.total} correct. Pass mark {result.passMark}%.
            </p>
          </div>
        </div>

        <ol className="divide-y divide-border">
          {result.answers.map((answer, answerIndex) => {
            const question = quiz.questions.find((item) => item._id === answer.questionId);
            return (
              <li key={answer.questionId} className="flex gap-3 p-5">
                {answer.correct ? (
                  <CheckCircle className="mt-0.5 size-5 text-success" />
                ) : (
                  <XCircle className="mt-0.5 size-5 text-danger" />
                )}
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium text-foreground">
                    {answerIndex + 1}. {question?.questionText ?? "Question"}
                  </p>
                  {!answer.correct && (
                    <dl className="mt-2 space-y-1">
                      <div className="flex flex-wrap gap-x-2">
                        <dt className="text-muted-foreground">Your answer:</dt>
                        <dd className="text-foreground">{answerLabel(question, answer.yourAnswer)}</dd>
                      </div>
                      <div className="flex flex-wrap gap-x-2">
                        <dt className="text-muted-foreground">Correct answer:</dt>
                        <dd className="font-medium text-success">{answerLabel(question, answer.correctAnswer)}</dd>
                      </div>
                    </dl>
                  )}
                  {answer.explanation && (
                    <p className="mt-3 flex gap-2 rounded-md bg-muted p-3 text-muted-foreground">
                      <Info className="mt-0.5" />
                      {answer.explanation}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4">
          {attempts.length > 0 ? (
            <Button variant="ghost" size="sm" aria-expanded={showHistory} onClick={() => setShowHistory((value) => !value)}>
              {showHistory ? "Hide attempt history" : `Show attempt history (${attempts.length})`}
            </Button>
          ) : (
            <span />
          )}
          <Button variant={result.passed ? "secondary" : "primary"} icon={<RefreshCw />} onClick={start}>
            {result.passed ? "Retake quiz" : "Try again"}
          </Button>
        </div>

        {showHistory && (
          <ul className="divide-y divide-border border-t border-border">
            {attempts.map((attempt, attemptIndex) => (
              <li key={attempt._id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <span className="text-muted-foreground">
                  Attempt {attempts.length - attemptIndex}
                  {attempt.submittedAt && <span className="ml-2 text-xs">{formatDate(attempt.submittedAt)}</span>}
                </span>
                <span className="flex items-center gap-3">
                  <span className="font-semibold tabular-nums text-foreground">{attempt.percentage}%</span>
                  <Badge tone={attempt.passed ? "success" : "warning"} dot>
                    {attempt.passed ? "Passed" : "Not passed"}
                  </Badge>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    );
  }

  return null;
}

function QuestionInput({ question, value, onChange }: { question: QuizQuestion; value: string; onChange: (value: string) => void }) {
  if (question.questionType === "fill_in_the_gap") {
    const inputId = `quiz-${question._id}`;
    return (
      <div>
        <label htmlFor={inputId} className="block text-base font-medium leading-relaxed text-foreground">
          {question.questionText}
        </label>
        <Input id={inputId} placeholder="Type your answer" value={value} onChange={(event) => onChange(event.target.value)} className="mt-4" />
      </div>
    );
  }

  const options =
    question.questionType === "true_false"
      ? [
          { id: "true", text: "True" },
          { id: "false", text: "False" },
        ]
      : question.options ?? [];

  return (
    <fieldset>
      <legend className="text-base font-medium leading-relaxed text-foreground">{question.questionText}</legend>
      <div className={cn("mt-4 gap-2.5", question.questionType === "true_false" ? "grid grid-cols-2" : "flex flex-col")}>
        {options.map((option) => (
          <label
            key={option.id}
            className="flex cursor-pointer items-start gap-3 rounded-md border border-border bg-surface p-3.5 text-sm transition-colors hover:border-border-strong has-checked:border-primary has-checked:bg-primary-soft"
          >
            <input
              type="radio"
              name={`quiz-${question._id}`}
              value={option.id}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="mt-0.5 size-4 shrink-0 cursor-pointer"
            />
            <span className="text-foreground">{option.text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
'@

Write-Host ""
Write-Host "Batch 6 done."

# AI-BBI redesign - batch 7 of 8: admin levels, skills, relationships, courses, payments
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root "package.json"))) { throw "Run this from your project root (the folder with package.json)." }
$utf8 = New-Object System.Text.UTF8Encoding $false
function Write-ProjectFile([string]$RelativePath, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($full)) | Out-Null
  [System.IO.File]::WriteAllText($full, ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  wrote $RelativePath"
}
Write-Host "Batch 7: admin levels, skills, relationships, courses, payments"

Write-ProjectFile "app/admin/levels/page.tsx" @'
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Button,
  ButtonLink,
  Card,
  CheckboxField,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  IconButton,
  Input,
  PageHeader,
  PageLoader,
  Switch,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Textarea,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { BarChart, ListChecks, Pencil, Plus, Trash } from "@/components/ui/icons";
import { createLevel, deleteLevel, getLevels, updateLevel, type CreateLevelPayload, type LearnerLevel } from "@/lib/api/learner-levels";

interface LevelForm {
  name: string;
  description: string;
  order: string;
  isActive: boolean;
}

const emptyForm: LevelForm = { name: "", description: "", order: "1", isActive: true };
const byOrder = (list: LearnerLevel[]) => [...list].sort((a, b) => a.order - b.order);

export default function LevelsPage() {
  const confirm = useConfirm();
  const showError = useErrorDialog();
  const [levels, setLevels] = useState<LearnerLevel[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<LearnerLevel | null>(null);
  const [form, setForm] = useState<LevelForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLevels(byOrder(await getLevels()));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm({ ...emptyForm, order: String((levels?.length ?? 0) + 1) });
    setEditorOpen(true);
  }

  function openEdit(level: LearnerLevel) {
    setEditing(level);
    setForm({ name: level.name, description: level.description, order: String(level.order), isActive: level.isActive });
    setEditorOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const payload: CreateLevelPayload = {
      name: form.name.trim(),
      description: form.description.trim(),
      order: parseInt(form.order, 10) || 1,
      isActive: form.isActive,
    };
    try {
      if (editing) {
        const updated = await updateLevel(editing._id, payload);
        setLevels((current) => byOrder((current ?? []).map((level) => (level._id === updated._id ? updated : level))));
        toast.success("Level saved");
      } else {
        const created = await createLevel(payload);
        setLevels((current) => byOrder([...(current ?? []), created]));
        toast.success("Level created");
      }
      setEditorOpen(false);
    } catch (error) {
      showError({ title: editing ? "The level wasn't saved" : "The level wasn't created", error });
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(level: LearnerLevel) {
    setBusyId(level._id);
    try {
      const updated = await updateLevel(level._id, { isActive: !level.isActive });
      setLevels((current) => (current ?? []).map((item) => (item._id === updated._id ? updated : item)));
      toast.success(updated.isActive ? "Level activated" : "Level deactivated");
    } catch (error) {
      showError({ title: "The level wasn't updated", error });
    } finally {
      setBusyId(null);
    }
  }

  async function remove(level: LearnerLevel) {
    const confirmed = await confirm({
      title: `Delete ${level.name}?`,
      description: "Courses and placement questions linked to this level may stop working. This can't be undone.",
      confirmLabel: "Delete level",
      tone: "danger",
    });
    if (!confirmed) return;
    setBusyId(level._id);
    try {
      await deleteLevel(level._id);
      setLevels((current) => (current ?? []).filter((item) => item._id !== level._id));
      toast.success("Level deleted");
    } catch (error) {
      showError({ title: "The level wasn't deleted", error });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Levels"
        description="Progression tiers for learners. Lower numbers come first."
        actions={
          <Button icon={<Plus />} onClick={openCreate}>
            New level
          </Button>
        }
      />

      {failed ? (
        <Card>
          <ErrorState
            title="Levels didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      ) : !levels ? (
        <PageLoader />
      ) : levels.length === 0 ? (
        <Card>
          <EmptyState
            icon={<BarChart className="size-5" />}
            title="No levels yet"
            description="Create your first level, for example Beginner, so courses have somewhere to belong."
            action={
              <Button icon={<Plus />} onClick={openCreate}>
                New level
              </Button>
            }
          />
        </Card>
      ) : (
        <Table>
          <THead>
            <tr>
              <TH className="w-20">Order</TH>
              <TH>Level</TH>
              <TH>Status</TH>
              <TH align="right">
                <span className="sr-only">Actions</span>
              </TH>
            </tr>
          </THead>
          <TBody>
            {levels.map((level) => (
              <TR key={level._id}>
                <TD label="Order">
                  <span className="grid size-8 place-items-center rounded-md bg-primary-soft text-sm font-semibold tabular-nums text-primary">{level.order}</span>
                </TD>
                <TD>
                  <p className="font-medium text-foreground">{level.name}</p>
                  {level.description && <p className="mt-0.5 line-clamp-2 max-w-xl text-sm text-muted-foreground">{level.description}</p>}
                </TD>
                <TD label="Status">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={level.isActive}
                      disabled={busyId === level._id}
                      onCheckedChange={() => toggleActive(level)}
                      aria-label={`${level.name} is active`}
                    />
                    <span className="text-sm text-muted-foreground">{level.isActive ? "Active" : "Inactive"}</span>
                  </div>
                </TD>
                <TD>
                  <div className="flex items-center justify-end gap-1 pt-2 md:pt-0">
                    <ButtonLink href={`/admin/levels/${level._id}/questions`} size="sm" variant="secondary" icon={<ListChecks />}>
                      Questions
                    </ButtonLink>
                    <IconButton label={`Edit ${level.name}`} icon={<Pencil />} onClick={() => openEdit(level)} />
                    <IconButton
                      label={`Delete ${level.name}`}
                      variant="danger-ghost"
                      icon={<Trash />}
                      loading={busyId === level._id}
                      onClick={() => remove(level)}
                    />
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}

      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        dismissible={!saving}
        title={editing ? "Edit level" : "New level"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditorOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="level-form" loading={saving}>
              {editing ? "Save changes" : "Create level"}
            </Button>
          </>
        }
      >
        <form id="level-form" onSubmit={save} className="space-y-4">
          <Field label="Name" htmlFor="level-name">
            <Input
              id="level-name"
              required
              placeholder="Beginner"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              data-autofocus=""
            />
          </Field>
          <Field label="Description" htmlFor="level-description" hint="What learners at this level already know.">
            <Textarea
              id="level-description"
              required
              rows={3}
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            />
          </Field>
          <Field label="Order" htmlFor="level-order" hint="Lower numbers appear first.">
            <div className="w-28">
              <Input
                id="level-order"
                type="number"
                min={1}
                value={form.order}
                onChange={(event) => setForm((current) => ({ ...current, order: event.target.value }))}
              />
            </div>
          </Field>
          <CheckboxField
            label="Active"
            description="Inactive levels are hidden from learners."
            checked={form.isActive}
            onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))}
          />
        </form>
      </Dialog>
    </>
  );
}
'@

Write-ProjectFile "app/admin/skills/page.tsx" @'
"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  IconButton,
  Input,
  PageHeader,
  PageLoader,
  Select,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Textarea,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { ListChecks, Pencil, Plus, Route, Search, Target, Trash } from "@/components/ui/icons";
import { createSkill, deleteSkill, getSkills, updateSkill, type CreateSkillPayload, type Skill } from "@/lib/api/skills";
import { plural } from "@/lib/utils";

interface SkillForm {
  name: string;
  category: string;
  description: string;
}

const emptyForm: SkillForm = { name: "", category: "", description: "" };

const suggestedCategories = [
  "Programming",
  "Math & Statistics",
  "Machine Learning",
  "Deep Learning",
  "NLP & LLMs",
  "Data Engineering",
  "Computer Vision",
  "AI Ethics",
];

const byName = (list: Skill[]) => [...list].sort((a, b) => a.name.localeCompare(b.name));

export default function AdminSkillsPage() {
  const confirm = useConfirm();
  const showError = useErrorDialog();
  const [skills, setSkills] = useState<Skill[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Skill | null>(null);
  const [form, setForm] = useState<SkillForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setSkills(byName(await getSkills()));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const categories = useMemo(() => Array.from(new Set((skills ?? []).map((skill) => skill.category).filter(Boolean))).sort(), [skills]);
  const categoryOptions = useMemo(() => Array.from(new Set([...categories, ...suggestedCategories])).sort(), [categories]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (skills ?? []).filter((skill) => {
      if (category !== "all" && skill.category !== category) return false;
      if (!term) return true;
      return [skill.name, skill.category, skill.description ?? ""].some((value) => value.toLowerCase().includes(term));
    });
  }, [skills, query, category]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setEditorOpen(true);
  }

  function openEdit(skill: Skill) {
    setEditing(skill);
    setForm({ name: skill.name, category: skill.category, description: skill.description ?? "" });
    setEditorOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const payload: CreateSkillPayload = {
      name: form.name.trim(),
      category: form.category.trim(),
      description: form.description.trim() || undefined,
    };
    try {
      if (editing) {
        const updated = await updateSkill(editing._id, payload);
        setSkills((current) => byName((current ?? []).map((skill) => (skill._id === updated._id ? updated : skill))));
        toast.success("Skill saved");
      } else {
        const created = await createSkill(payload);
        setSkills((current) => byName([...(current ?? []), created]));
        toast.success("Skill created");
      }
      setEditorOpen(false);
    } catch (error) {
      showError({ title: editing ? "The skill wasn't saved" : "The skill wasn't created", error });
    } finally {
      setSaving(false);
    }
  }

  async function remove(skill: Skill) {
    const confirmed = await confirm({
      title: `Delete ${skill.name}?`,
      description: "Courses that require or award this skill may be affected. This can't be undone.",
      confirmLabel: "Delete skill",
      tone: "danger",
    });
    if (!confirmed) return;
    setBusyId(skill._id);
    try {
      await deleteSkill(skill._id);
      setSkills((current) => (current ?? []).filter((item) => item._id !== skill._id));
      toast.success("Skill deleted");
    } catch (error) {
      showError({ title: "The skill wasn't deleted", error });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Skills"
        description="Skills power the placement check, course prerequisites and the skills each course awards."
        actions={
          <>
            <ButtonLink href="/admin/skills/relationships" variant="secondary" icon={<Route />}>
              Relationships
            </ButtonLink>
            <Button icon={<Plus />} onClick={openCreate}>
              New skill
            </Button>
          </>
        }
      />

      {failed ? (
        <Card>
          <ErrorState
            title="Skills didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      ) : !skills ? (
        <PageLoader />
      ) : skills.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Target className="size-5" />}
            title="No skills yet"
            description="Add skills to power placement checks and course prerequisites."
            action={
              <Button icon={<Plus />} onClick={openCreate}>
                New skill
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <Input
                type="search"
                aria-label="Search skills"
                placeholder="Search by name, category or description"
                icon={<Search />}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <Select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)} wrapperClassName="sm:w-60">
              <option value="all">All categories ({skills.length})</option>
              {categories.map((name) => (
                <option key={name} value={name}>
                  {name} ({skills.filter((skill) => skill.category === name).length})
                </option>
              ))}
            </Select>
          </div>

          {visible.length === 0 ? (
            <Card>
              <EmptyState title="No skills match" description="Try a different search or category." />
            </Card>
          ) : (
            <Table>
              <THead>
                <tr>
                  <TH>Skill</TH>
                  <TH>Category</TH>
                  <TH>Includes</TH>
                  <TH align="right">
                    <span className="sr-only">Actions</span>
                  </TH>
                </tr>
              </THead>
              <TBody>
                {visible.map((skill) => {
                  const includes = skill.impliesSkills?.length ?? 0;
                  return (
                    <TR key={skill._id}>
                      <TD>
                        <p className="font-medium text-foreground">{skill.name}</p>
                        {skill.description && <p className="mt-0.5 line-clamp-2 max-w-xl text-sm text-muted-foreground">{skill.description}</p>}
                      </TD>
                      <TD label="Category">
                        <Badge>{skill.category}</Badge>
                      </TD>
                      <TD label="Includes">
                        <span className="text-sm text-muted-foreground">{includes > 0 ? plural(includes, "skill") : "None"}</span>
                      </TD>
                      <TD>
                        <div className="flex items-center justify-end gap-1 pt-2 md:pt-0">
                          <ButtonLink href={`/admin/skills/${skill._id}/questions`} size="sm" variant="secondary" icon={<ListChecks />}>
                            Questions
                          </ButtonLink>
                          <IconButton label={`Edit ${skill.name}`} icon={<Pencil />} onClick={() => openEdit(skill)} />
                          <IconButton
                            label={`Delete ${skill.name}`}
                            variant="danger-ghost"
                            icon={<Trash />}
                            loading={busyId === skill._id}
                            onClick={() => remove(skill)}
                          />
                        </div>
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </>
      )}

      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        dismissible={!saving}
        title={editing ? "Edit skill" : "New skill"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditorOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="skill-form" loading={saving}>
              {editing ? "Save changes" : "Create skill"}
            </Button>
          </>
        }
      >
        <form id="skill-form" onSubmit={save} className="space-y-4">
          <Field label="Name" htmlFor="skill-name">
            <Input
              id="skill-name"
              required
              placeholder="Python basics"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              data-autofocus=""
            />
          </Field>
          <Field label="Category" htmlFor="skill-category" hint="Pick a suggestion or type a new category.">
            <Input
              id="skill-category"
              required
              list="skill-categories"
              placeholder="Machine Learning"
              value={form.category}
              onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
            />
            <datalist id="skill-categories">
              {categoryOptions.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </Field>
          <Field label="Description" htmlFor="skill-description" optional>
            <Textarea
              id="skill-description"
              rows={3}
              placeholder="What someone with this skill can do"
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            />
          </Field>
        </form>
      </Dialog>
    </>
  );
}
'@

Write-ProjectFile "app/admin/skills/relationships/page.tsx" @'
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  CardHeader,
  CheckboxField,
  EmptyState,
  ErrorState,
  Field,
  Input,
  PageHeader,
  PageLoader,
  Select,
  Spinner,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { Check, Search, Target } from "@/components/ui/icons";
import { getSkillRelationships, getSkills, updateSkillRelationships, type Skill } from "@/lib/api/skills";
import { refId } from "@/lib/utils";

function sameSet(a: string[], b: string[]) {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((id) => set.has(id));
}

export default function SkillRelationshipsPage() {
  const confirm = useConfirm();
  const showError = useErrorDialog();
  const [skills, setSkills] = useState<Skill[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [available, setAvailable] = useState<Skill[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [impliedIds, setImpliedIds] = useState<string[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailFailed, setDetailFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const load = useCallback(async () => {
    try {
      const data = [...(await getSkills())].sort((a, b) => a.name.localeCompare(b.name));
      setSkills(data);
      if (data.length > 0) setSelectedId((current) => current || data[0]._id);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const loadDetail = useCallback(async (id: string) => {
    setLoadingDetail(true);
    setDetailFailed(false);
    try {
      const data = await getSkillRelationships(id);
      const ids = (data.skill.impliesSkills ?? []).map(refId).filter(Boolean);
      setAvailable([...data.availableSkills].sort((a, b) => a.name.localeCompare(b.name)));
      setSavedIds(ids);
      setImpliedIds(ids);
    } catch {
      setDetailFailed(true);
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    if (selectedId) loadDetail(selectedId);
  }, [selectedId, loadDetail]);

  const selected = skills?.find((skill) => skill._id === selectedId) ?? null;
  const dirty = !sameSet(savedIds, impliedIds);
  const nameOf = (id: string) => skills?.find((skill) => skill._id === id)?.name ?? available.find((skill) => skill._id === id)?.name ?? id;

  const categories = useMemo(() => Array.from(new Set(available.map((skill) => skill.category).filter(Boolean))).sort(), [available]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return available.filter((skill) => {
      if (category !== "all" && skill.category !== category) return false;
      return !term || skill.name.toLowerCase().includes(term) || skill.category.toLowerCase().includes(term);
    });
  }, [available, query, category]);

  async function changeSkill(id: string) {
    if (id === selectedId) return;
    if (dirty) {
      const discard = await confirm({
        title: "Discard unsaved changes?",
        description: `Your changes to ${selected?.name ?? "this skill"} haven't been saved.`,
        confirmLabel: "Discard changes",
        tone: "danger",
      });
      if (!discard) return;
    }
    setQuery("");
    setCategory("all");
    setSelectedId(id);
  }

  function toggle(id: string) {
    setImpliedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  async function save() {
    if (!selectedId) return;
    setSaving(true);
    try {
      const updated = await updateSkillRelationships(selectedId, impliedIds);
      setSkills((current) => (current ?? []).map((skill) => (skill._id === updated._id ? updated : skill)));
      setSavedIds(impliedIds);
      toast.success("Relationships saved");
    } catch (error) {
      showError({ title: "The relationships weren't saved", error, actionLabel: "Try again", onAction: save });
    } finally {
      setSaving(false);
    }
  }

  const header = (
    <PageHeader
      back={{ href: "/admin/skills", label: "Skills" }}
      title="Skill relationships"
      description="When a learner masters a skill, they also get credit for every skill it includes."
    />
  );

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState
            title="Skills didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      </>
    );
  }

  if (!skills) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  if (skills.length === 0) {
    return (
      <>
        {header}
        <Card>
          <EmptyState
            icon={<Target className="size-5" />}
            title="No skills yet"
            description="Create skills first, then come back to link them."
            action={<ButtonLink href="/admin/skills">Go to skills</ButtonLink>}
          />
        </Card>
      </>
    );
  }

  return (
    <>
      {header}

      <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <Field label="Skill" htmlFor="source-skill">
              <Select id="source-skill" value={selectedId} onChange={(event) => changeSkill(event.target.value)}>
                {skills.map((skill) => (
                  <option key={skill._id} value={skill._id}>
                    {skill.name} ({skill.category})
                  </option>
                ))}
              </Select>
            </Field>
            {selected?.description && <p className="mt-3 text-sm text-muted-foreground">{selected.description}</p>}
          </Card>

          <Card>
            <h2 className="text-sm font-semibold text-foreground">Mastering {selected?.name} also counts as</h2>
            {impliedIds.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No other skills yet. Tick them in the list.</p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {impliedIds.map((id) => (
                  <li key={id}>
                    <Badge tone="success" icon={<Check className="size-3" />}>
                      {nameOf(id)}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card padding="none" className="flex flex-col">
          <div className="border-b border-border p-5">
            <CardHeader
              title={`Skills included in ${selected?.name ?? "this skill"}`}
              description="Tick every foundation skill this one already covers."
              action={<Badge tone="primary">{impliedIds.length} selected</Badge>}
            />
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <div className="flex-1">
                <Input
                  type="search"
                  aria-label="Search skills"
                  placeholder="Search skills"
                  icon={<Search />}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <Select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)} wrapperClassName="sm:w-52">
                <option value="all">All categories</option>
                {categories.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex-1 p-5">
            {loadingDetail ? (
              <div role="status" className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
                <Spinner className="text-primary" />
                Loading skills
              </div>
            ) : detailFailed ? (
              <ErrorState title="This skill's relationships didn't load" onRetry={() => loadDetail(selectedId)} />
            ) : visible.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No skills match this search.</p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {visible.map((skill) => (
                  <CheckboxField
                    key={skill._id}
                    label={skill.name}
                    description={skill.category}
                    checked={impliedIds.includes(skill._id)}
                    onChange={() => toggle(skill._id)}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 rounded-b-lg border-t border-border bg-surface p-4">
            {dirty && <span className="mr-auto text-sm font-medium text-warning">Unsaved changes</span>}
            <Button variant="secondary" disabled={!dirty || saving} onClick={() => setImpliedIds(savedIds)}>
              Discard
            </Button>
            <Button loading={saving} disabled={!dirty} onClick={save}>
              Save changes
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
'@

Write-ProjectFile "app/admin/courses/page.tsx" @'
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CourseThumb } from "@/components/courses/CourseThumb";
import {
  Alert,
  Badge,
  Button,
  ButtonLink,
  Card,
  Chip,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  IconButton,
  Input,
  PageHeader,
  PageLoader,
  Select,
  Switch,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Textarea,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { BookOpen, Check, ChevronRight, Layers, Pencil, Plus, Search, Trash } from "@/components/ui/icons";
import { createCourse, deleteCourse, getCourses, toggleCoursePublish, updateCourse, type Course, type CreateCoursePayload } from "@/lib/api/courses";
import { getLevels, type LearnerLevel } from "@/lib/api/learner-levels";
import { getSkills, type Skill } from "@/lib/api/skills";
import { siteConfig } from "@/lib/site-config";
import { formatPrice, plural, refField, refId } from "@/lib/utils";

interface CourseForm {
  levelId: string;
  title: string;
  description: string;
  thumbnail: string;
  order: string;
  price: string;
  requiredSkills: string[];
  grantedSkills: string[];
}

function emptyForm(levelId: string, order: number): CourseForm {
  return { levelId, title: "", description: "", thumbnail: "", order: String(order), price: "0", requiredSkills: [], grantedSkills: [] };
}

const byOrder = (list: Course[]) => [...list].sort((a, b) => a.order - b.order);

export default function AdminCoursesPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <CoursesContent />
    </Suspense>
  );
}

function CoursesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const confirm = useConfirm();
  const showError = useErrorDialog();

  const [courses, setCourses] = useState<Course[] | null>(null);
  const [levels, setLevels] = useState<LearnerLevel[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [failed, setFailed] = useState(false);
  const [levelFilter, setLevelFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [form, setForm] = useState<CourseForm>(emptyForm("", 1));
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [courseList, levelList, skillList] = await Promise.all([getCourses(), getLevels(), getSkills().catch(() => [] as Skill[])]);
      setCourses(byOrder(courseList));
      setLevels([...levelList].sort((a, b) => a.order - b.order));
      setSkills([...skillList].sort((a, b) => a.name.localeCompare(b.name)));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const activeLevels = levels.filter((level) => level.isActive);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm(activeLevels[0]?._id ?? "", (courses?.length ?? 0) + 1));
    setEditorOpen(true);
  }

  // "New course" on the overview page links here with ?new=1
  const wantsNew = searchParams.get("new") === "1";
  useEffect(() => {
    if (wantsNew && courses) {
      openCreate();
      router.replace("/admin/courses");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsNew, courses]);

  function openEdit(course: Course) {
    setEditing(course);
    setForm({
      levelId: refId(course.levelId),
      title: course.title,
      description: course.description ?? "",
      thumbnail: course.thumbnail ?? "",
      order: String(course.order),
      price: String(course.price ?? 0),
      requiredSkills: (course.requiredSkills ?? []).map(refId).filter(Boolean),
      grantedSkills: (course.grantedSkills ?? []).map(refId).filter(Boolean),
    });
    setEditorOpen(true);
  }

  function levelName(course: Course) {
    return refField(course.levelId, "name") ?? levels.find((level) => level._id === refId(course.levelId))?.name ?? "No level";
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!form.levelId) {
      showError({ title: "Choose a level", message: "Every course needs a level. Create one on the Levels page first." });
      return;
    }
    setSaving(true);
    const payload: CreateCoursePayload = {
      levelId: form.levelId,
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      thumbnail: form.thumbnail.trim() || undefined,
      order: parseInt(form.order, 10) || 1,
      price: Math.max(0, parseFloat(form.price) || 0),
      requiredSkills: form.requiredSkills,
      grantedSkills: form.grantedSkills,
    };
    try {
      if (editing) {
        const updated = await updateCourse(editing._id, payload);
        setCourses((current) => byOrder((current ?? []).map((course) => (course._id === updated._id ? updated : course))));
        toast.success("Course saved");
      } else {
        const created = await createCourse(payload);
        setCourses((current) => byOrder([...(current ?? []), created]));
        toast.success("Course created");
      }
      setEditorOpen(false);
    } catch (error) {
      showError({ title: editing ? "The course wasn't saved" : "The course wasn't created", error });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(course: Course) {
    if (course.isPublished) {
      const confirmed = await confirm({
        title: `Unpublish ${course.title}?`,
        description: "Learners won't be able to find or enroll in it until you publish it again.",
        confirmLabel: "Unpublish",
      });
      if (!confirmed) return;
    }
    setBusyId(course._id);
    try {
      const updated = await toggleCoursePublish(course._id);
      setCourses((current) => (current ?? []).map((item) => (item._id === updated._id ? updated : item)));
      toast.success(updated.isPublished ? "Course published" : "Course unpublished");
    } catch (error) {
      showError({ title: course.isPublished ? "The course wasn't unpublished" : "The course wasn't published", error });
    } finally {
      setBusyId(null);
    }
  }

  async function remove(course: Course) {
    const confirmed = await confirm({
      title: `Delete ${course.title}?`,
      description: "Its sections, lessons and quizzes are deleted too. This can't be undone.",
      confirmLabel: "Delete course",
      tone: "danger",
    });
    if (!confirmed) return;
    setBusyId(course._id);
    try {
      await deleteCourse(course._id);
      setCourses((current) => (current ?? []).filter((item) => item._id !== course._id));
      toast.success("Course deleted");
    } catch (error) {
      showError({ title: "The course wasn't deleted", error });
    } finally {
      setBusyId(null);
    }
  }

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (courses ?? []).filter((course) => {
      if (levelFilter !== "all" && refId(course.levelId) !== levelFilter) return false;
      return !term || course.title.toLowerCase().includes(term);
    });
  }, [courses, levelFilter, query]);

  return (
    <>
      <PageHeader
        title="Courses"
        description="Create courses, set their prerequisites and build their lessons."
        actions={
          <Button icon={<Plus />} onClick={openCreate}>
            New course
          </Button>
        }
      />

      {failed ? (
        <Card>
          <ErrorState
            title="Courses didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      ) : !courses ? (
        <PageLoader />
      ) : courses.length === 0 ? (
        <Card>
          <EmptyState
            icon={<BookOpen className="size-5" />}
            title="No courses yet"
            description="Create your first course, then add sections and lessons in the course builder."
            action={
              <Button icon={<Plus />} onClick={openCreate}>
                New course
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <Input
                type="search"
                aria-label="Search courses"
                placeholder="Search courses"
                icon={<Search />}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <Select aria-label="Filter by level" value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)} wrapperClassName="sm:w-52">
              <option value="all">All levels</option>
              {levels.map((level) => (
                <option key={level._id} value={level._id}>
                  {level.name}
                </option>
              ))}
            </Select>
          </div>

          {visible.length === 0 ? (
            <Card>
              <EmptyState title="No courses match" description="Try a different search or level." />
            </Card>
          ) : (
            <Table>
              <THead>
                <tr>
                  <TH>Course</TH>
                  <TH>Level</TH>
                  <TH>Price</TH>
                  <TH>Status</TH>
                  <TH align="right">
                    <span className="sr-only">Actions</span>
                  </TH>
                </tr>
              </THead>
              <TBody>
                {visible.map((course) => {
                  const required = course.requiredSkills?.length ?? 0;
                  const granted = course.grantedSkills?.length ?? 0;
                  return (
                    <TR key={course._id}>
                      <TD>
                        <div className="flex items-center gap-3">
                          <CourseThumb src={course.thumbnail} className="hidden h-10 w-16 rounded-md sm:block" />
                          <div className="min-w-0">
                            <Link href={`/admin/courses/${course._id}`} className="font-medium text-foreground hover:text-primary">
                              {course.title}
                            </Link>
                            {(required > 0 || granted > 0) && (
                              <div className="mt-1 flex flex-wrap gap-1.5">
                                {required > 0 && <Badge tone="warning">Needs {plural(required, "skill")}</Badge>}
                                {granted > 0 && <Badge tone="success">Awards {plural(granted, "skill")}</Badge>}
                              </div>
                            )}
                          </div>
                        </div>
                      </TD>
                      <TD label="Level">
                        <span className="text-muted-foreground">{levelName(course)}</span>
                      </TD>
                      <TD label="Price">
                        <span className="tabular-nums text-foreground">{formatPrice(course.price)}</span>
                      </TD>
                      <TD label="Status">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={course.isPublished}
                            disabled={busyId === course._id}
                            onCheckedChange={() => togglePublish(course)}
                            aria-label={`${course.title} is published`}
                          />
                          <span className="text-sm text-muted-foreground">{course.isPublished ? "Live" : "Draft"}</span>
                        </div>
                      </TD>
                      <TD>
                        <div className="flex items-center justify-end gap-1 pt-2 md:pt-0">
                          <ButtonLink href={`/admin/courses/${course._id}`} size="sm" variant="secondary" icon={<Layers />}>
                            Build
                          </ButtonLink>
                          <IconButton label={`Edit ${course.title}`} icon={<Pencil />} onClick={() => openEdit(course)} />
                          <IconButton
                            label={`Delete ${course.title}`}
                            variant="danger-ghost"
                            icon={<Trash />}
                            loading={busyId === course._id}
                            onClick={() => remove(course)}
                          />
                        </div>
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </>
      )}

      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        dismissible={!saving}
        placement="right"
        size="lg"
        title={editing ? "Edit course" : "New course"}
        description={editing ? editing.title : "Learners see it once you publish it."}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditorOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="course-form" loading={saving}>
              {editing ? "Save changes" : "Create course"}
            </Button>
          </>
        }
      >
        <form id="course-form" onSubmit={save} className="space-y-5">
          <Field label="Title" htmlFor="course-title">
            <Input
              id="course-title"
              required
              placeholder="Introduction to machine learning"
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              data-autofocus=""
            />
          </Field>

          <Field label="Level" htmlFor="course-level">
            {activeLevels.length === 0 ? (
              <Alert tone="warning">
                Create an active level on the{" "}
                <Link href="/admin/levels" className="font-medium text-primary underline">
                  Levels page
                </Link>{" "}
                first.
              </Alert>
            ) : (
              <Select
                id="course-level"
                required
                value={form.levelId}
                onChange={(event) => setForm((current) => ({ ...current, levelId: event.target.value }))}
              >
                {activeLevels.map((level) => (
                  <option key={level._id} value={level._id}>
                    {level.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field label="Description" htmlFor="course-description" optional>
            <Textarea
              id="course-description"
              rows={3}
              placeholder="What learners will be able to do after this course"
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            />
          </Field>

          <Field label="Thumbnail URL" htmlFor="course-thumbnail" optional hint="You can also upload an image in the course builder.">
            <Input
              id="course-thumbnail"
              type="url"
              placeholder="https://"
              value={form.thumbnail}
              onChange={(event) => setForm((current) => ({ ...current, thumbnail: event.target.value }))}
            />
          </Field>
          {form.thumbnail && <CourseThumb src={form.thumbnail} alt="Thumbnail preview" className="aspect-video w-full rounded-md border border-border" />}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Display order" htmlFor="course-order">
              <Input
                id="course-order"
                type="number"
                min={1}
                value={form.order}
                onChange={(event) => setForm((current) => ({ ...current, order: event.target.value }))}
              />
            </Field>
            <Field label={`Price (${siteConfig.currency.code})`} htmlFor="course-price" hint="Use 0 for a free course.">
              <Input
                id="course-price"
                type="number"
                min={0}
                value={form.price}
                onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
              />
            </Field>
          </div>

          <Field label="Prerequisite skills" hint={`${plural(form.requiredSkills.length, "skill")} selected. Learners must master all of them to enroll.`}>
            <SkillPicker
              skills={skills}
              selected={form.requiredSkills}
              onChange={(requiredSkills) => setForm((current) => ({ ...current, requiredSkills }))}
            />
          </Field>

          <Field label="Skills awarded" hint="Given to learners when they finish every lesson.">
            <SkillPicker
              skills={skills}
              selected={form.grantedSkills}
              onChange={(grantedSkills) => setForm((current) => ({ ...current, grantedSkills }))}
            />
          </Field>

          {editing && (
            <Link
              href={`/admin/courses/${editing._id}`}
              className="flex items-center justify-between gap-3 rounded-md border border-border p-4 transition-colors hover:bg-muted"
            >
              <span>
                <span className="block font-medium text-foreground">Build course content</span>
                <span className="block text-sm text-muted-foreground">Add sections, lessons and quizzes</span>
              </span>
              <ChevronRight className="text-muted-foreground" />
            </Link>
          )}
        </form>
      </Dialog>
    </>
  );
}

function SkillPicker({ skills, selected, onChange }: { skills: Skill[]; selected: string[]; onChange: (ids: string[]) => void }) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const visible = term ? skills.filter((skill) => skill.name.toLowerCase().includes(term)) : skills;

  function toggle(id: string) {
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  }

  if (skills.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border-strong p-3 text-sm text-muted-foreground">
        No skills yet.{" "}
        <Link href="/admin/skills" className="font-medium text-primary underline">
          Create skills
        </Link>{" "}
        first.
      </p>
    );
  }

  return (
    <div className="rounded-md border border-border">
      {skills.length > 8 && (
        <div className="border-b border-border p-2">
          <Input size="sm" type="search" aria-label="Filter skills" placeholder="Filter skills" icon={<Search />} value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
      )}
      <div className="scroll-area flex max-h-44 flex-wrap content-start gap-1.5 p-2">
        {visible.length === 0 ? (
          <p className="p-1 text-sm text-muted-foreground">No skills match.</p>
        ) : (
          visible.map((skill) => {
            const isSelected = selected.includes(skill._id);
            return (
              <Chip key={skill._id} selected={isSelected} onClick={() => toggle(skill._id)}>
                {isSelected && <Check className="size-3.5" />}
                {skill.name}
              </Chip>
            );
          })
        )}
      </div>
    </div>
  );
}
'@

Write-ProjectFile "app/admin/payments/page.tsx" @'
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Badge,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Input,
  PageHeader,
  PageLoader,
  Stat,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "@/components/ui";
import { CheckCircle, CreditCard, Search, Wallet, XCircle } from "@/components/ui/icons";
import { getAllPayments, type AdminPayment } from "@/lib/api/payments";
import { formatDate, formatMoney, refField } from "@/lib/utils";

type StatusFilter = "all" | "success" | "failed";

const filters: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "success", label: "Paid" },
  { value: "failed", label: "Failed" },
];

function learnerOf(payment: AdminPayment) {
  return refField(payment.userId, "email") ?? (typeof payment.userId === "string" ? payment.userId : "Unknown learner");
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPayment[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const load = useCallback(async () => {
    try {
      const data = await getAllPayments();
      setPayments([...data].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (payments ?? []).filter((payment) => {
      if (status !== "all" && payment.status !== status) return false;
      if (!term) return true;
      return [learnerOf(payment), refField(payment.courseId, "title") ?? "", payment.reference].some((value) => value.toLowerCase().includes(term));
    });
  }, [payments, query, status]);

  const header = <PageHeader title="Payments" description="Every course purchase on the platform." />;

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState
            title="Payments didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      </>
    );
  }

  if (!payments) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  const successful = payments.filter((payment) => payment.status === "success");
  const failedCount = payments.filter((payment) => payment.status === "failed").length;
  const revenue = successful.reduce((sum, payment) => sum + payment.amount, 0);
  const counts: Record<StatusFilter, number> = { all: payments.length, success: successful.length, failed: failedCount };

  return (
    <>
      {header}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Revenue" value={formatMoney(revenue)} icon={<Wallet />} />
        <Stat label="Successful" value={successful.length} icon={<CheckCircle />} tone="success" />
        <Stat label="Failed" value={failedCount} icon={<XCircle />} tone={failedCount > 0 ? "danger" : "default"} />
      </div>

      {payments.length === 0 ? (
        <Card className="mt-6">
          <EmptyState icon={<CreditCard className="size-5" />} title="No payments yet" description="Payments appear here when learners buy a paid course." />
        </Card>
      ) : (
        <>
          <div className="mb-4 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <Input
                type="search"
                aria-label="Search payments"
                placeholder="Search by email, course or reference"
                icon={<Search />}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="flex gap-2">
              {filters.map((option) => (
                <Chip key={option.value} selected={status === option.value} count={counts[option.value]} onClick={() => setStatus(option.value)}>
                  {option.label}
                </Chip>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <Card>
              <EmptyState title="No payments match" description="Try a different search or status." />
            </Card>
          ) : (
            <Table>
              <THead>
                <tr>
                  <TH>Date</TH>
                  <TH>Learner</TH>
                  <TH>Course</TH>
                  <TH>Reference</TH>
                  <TH align="right">Amount</TH>
                  <TH>Status</TH>
                </tr>
              </THead>
              <TBody>
                {visible.map((payment) => {
                  const paid = payment.status === "success";
                  return (
                    <TR key={payment._id}>
                      <TD label="Date">
                        <span className="whitespace-nowrap text-muted-foreground">{formatDate(payment.createdAt)}</span>
                      </TD>
                      <TD label="Learner">
                        <span className="break-all text-foreground">{learnerOf(payment)}</span>
                      </TD>
                      <TD label="Course">
                        <span className="text-foreground">{refField(payment.courseId, "title") ?? "Course"}</span>
                      </TD>
                      <TD label="Reference">
                        <span className="break-all font-mono text-xs text-muted-foreground">{payment.reference}</span>
                      </TD>
                      <TD label="Amount" align="right">
                        <span className="font-semibold tabular-nums text-foreground">{formatMoney(payment.amount)}</span>
                      </TD>
                      <TD label="Status">
                        <Badge tone={paid ? "success" : "danger"} dot>
                          {paid ? "Paid" : "Failed"}
                        </Badge>
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </>
      )}
    </>
  );
}
'@

Write-Host ""
Write-Host "Batch 7 done."

# AI-BBI redesign - batch 8 of 8: course builder, lessons, quiz editor, question banks, cleanup
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root "package.json"))) { throw "Run this from your project root (the folder with package.json)." }
$utf8 = New-Object System.Text.UTF8Encoding $false
function Write-ProjectFile([string]$RelativePath, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($full)) | Out-Null
  [System.IO.File]::WriteAllText($full, ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  wrote $RelativePath"
}
Write-Host "Batch 8: course builder, lessons, quiz editor, question banks, cleanup"

Write-ProjectFile "components/admin/MarkdownEditor.tsx" @'
"use client";

import dynamic from "next/dynamic";
import { useTheme } from "@/components/theme/use-theme";
import { Skeleton } from "@/components/ui/Spinner";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
  loading: () => <Skeleton className="h-[420px] w-full" />,
});

/** Markdown editor that follows the light or dark theme. */
export function MarkdownEditor({ value, onChange, height = 420 }: { value: string; onChange: (value: string) => void; height?: number }) {
  const { theme } = useTheme();
  return (
    <div className="md-editor" data-color-mode={theme}>
      <MDEditor value={value} onChange={(next) => onChange(next ?? "")} height={height} preview="live" />
    </div>
  );
}
'@

Write-ProjectFile "components/admin/FileDrop.tsx" @'
"use client";

import { useRef, useState } from "react";
import { Progress } from "@/components/ui/Progress";
import { Paperclip, Upload } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

interface FileDropProps {
  title: string;
  hint: string;
  accept?: string;
  disabled?: boolean;
  /** Upload progress 0-100, or null when not uploading */
  progress?: number | null;
  selectedName?: string;
  selectedSize?: number;
  onSelect: (file: File) => void;
}

/** Click to browse or drop a file. Shows the chosen file and upload progress. */
export function FileDrop({ title, hint, accept, disabled = false, progress = null, selectedName, selectedSize, onSelect }: FileDropProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const uploading = progress !== null;

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        tabIndex={-1}
        className="sr-only"
        disabled={disabled || uploading}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onSelect(file);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        disabled={disabled || uploading}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files?.[0];
          if (file && !disabled && !uploading) onSelect(file);
        }}
        className={cn(
          "flex w-full flex-col items-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors disabled:cursor-not-allowed",
          dragging ? "border-primary bg-primary-soft" : "border-border-strong hover:border-primary hover:bg-primary-soft/40"
        )}
      >
        {uploading ? (
          <span className="block w-full max-w-xs">
            <Upload className="mx-auto size-6 text-primary" />
            <span className="mt-3 block text-sm font-medium text-foreground">Uploading {progress}%</span>
            <Progress value={progress ?? 0} label="Upload progress" className="mt-2" />
          </span>
        ) : selectedName ? (
          <>
            <Paperclip className="size-6 text-primary" />
            <span className="mt-3 block max-w-full truncate text-sm font-medium text-foreground">{selectedName}</span>
            {selectedSize !== undefined && <span className="text-sm text-muted-foreground">{(selectedSize / (1024 * 1024)).toFixed(2)} MB</span>}
            <span className="mt-3 text-sm font-medium text-primary">Choose a different file</span>
          </>
        ) : (
          <>
            <Upload className="size-6 text-muted-foreground" />
            <span className="mt-3 text-sm font-medium text-foreground">{title}</span>
            <span className="mt-1 text-sm text-muted-foreground">{hint}</span>
            <span className="mt-3 text-xs text-muted-foreground">Click to browse, or drop a file here</span>
          </>
        )}
      </button>
    </div>
  );
}
'@

Write-ProjectFile "app/admin/courses/[courseId]/page.tsx" @'
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FileDrop } from "@/components/admin/FileDrop";
import { CourseThumb } from "@/components/courses/CourseThumb";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  IconButton,
  Input,
  PageHeader,
  PageLoader,
  Select,
  Textarea,
  iconButtonClasses,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { ChevronRight, FileText, GripVertical, Layers, Paperclip, Pencil, PlayCircle, Plus, Trash } from "@/components/ui/icons";
import { getCourse, toggleCoursePublish, updateCourse, uploadCourseThumbnail, type Course } from "@/lib/api/courses";
import { getLevels, type LearnerLevel } from "@/lib/api/learner-levels";
import { deleteLesson, getLessons, reorderLessons, updateLesson, type Lesson } from "@/lib/api/lessons";
import { createSection, deleteSection, getSections, reorderSections, updateSection, type Section } from "@/lib/api/sections";
import { cn, plural, refField, refId } from "@/lib/utils";

const typeIcons = { video: PlayCircle, text: FileText, file: Paperclip };
const typeLabels = { video: "Video", text: "Reading", file: "File" };

export default function CourseBuilderPage() {
  const { courseId } = useParams() as { courseId: string };
  const confirm = useConfirm();
  const showError = useErrorDialog();

  const [course, setCourse] = useState<Course | null>(null);
  const [levels, setLevels] = useState<LearnerLevel[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [lessonsMap, setLessonsMap] = useState<Record<string, Lesson[]>>({});
  const [failed, setFailed] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [addingSection, setAddingSection] = useState(false);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [details, setDetails] = useState({ title: "", description: "", levelId: "", order: "1" });
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [thumbPreview, setThumbPreview] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [savingDetails, setSavingDetails] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const load = useCallback(async () => {
    try {
      const [courseData, sectionList, levelList] = await Promise.all([getCourse(courseId), getSections(courseId), getLevels()]);
      const sorted = [...sectionList].sort((a, b) => a.order - b.order);
      const lessonLists = await Promise.all(sorted.map((section) => getLessons(section._id)));
      setCourse(courseData);
      setLevels(levelList);
      setSections(sorted);
      setLessonsMap(Object.fromEntries(sorted.map((section, index) => [section._id, [...lessonLists[index]].sort((a, b) => a.order - b.order)])));
    } catch {
      setFailed(true);
    }
  }, [courseId]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return (
      <Card>
        <ErrorState
          title="This course didn't load"
          onRetry={() => {
            setFailed(false);
            load();
          }}
        />
      </Card>
    );
  }

  if (!course) return <PageLoader />;

  const allLessons = Object.values(lessonsMap).flat();
  const liveLessons = allLessons.filter((lesson) => lesson.isPublished).length;
  const levelName = refField(course.levelId, "name") ?? levels.find((level) => level._id === refId(course.levelId))?.name ?? "No level";

  function openDetails() {
    if (!course) return;
    setDetails({ title: course.title, description: course.description ?? "", levelId: refId(course.levelId), order: String(course.order) });
    setThumbFile(null);
    setThumbPreview(course.thumbnail ?? "");
    setUploadProgress(null);
    setDetailsOpen(true);
  }

  async function saveDetails(event: FormEvent) {
    event.preventDefault();
    if (!course) return;
    setSavingDetails(true);
    try {
      if (thumbFile) {
        setUploadProgress(0);
        await uploadCourseThumbnail(course._id, thumbFile, setUploadProgress);
      }
      const updated = await updateCourse(course._id, {
        title: details.title.trim(),
        description: details.description.trim() || undefined,
        levelId: details.levelId,
        order: parseInt(details.order, 10) || course.order,
      });
      setCourse(updated);
      setDetailsOpen(false);
      toast.success("Course details saved");
    } catch (error) {
      showError({ title: "The course details weren't saved", error });
    } finally {
      setSavingDetails(false);
      setUploadProgress(null);
    }
  }

  async function togglePublish() {
    if (!course) return;
    if (course.isPublished) {
      const confirmed = await confirm({
        title: `Unpublish ${course.title}?`,
        description: "Learners won't be able to find or enroll in it until you publish it again.",
        confirmLabel: "Unpublish",
      });
      if (!confirmed) return;
    }
    setPublishing(true);
    try {
      const updated = await toggleCoursePublish(course._id);
      setCourse(updated);
      toast.success(updated.isPublished ? "Course published" : "Course unpublished");
    } catch (error) {
      showError({ title: course.isPublished ? "The course wasn't unpublished" : "The course wasn't published", error });
    } finally {
      setPublishing(false);
    }
  }

  async function addSection(event: FormEvent) {
    event.preventDefault();
    const title = newSectionTitle.trim();
    if (!title) return;
    setAddingSection(true);
    try {
      const section = await createSection(courseId, { title, order: sections.length + 1 });
      setSections((current) => [...current, section]);
      setLessonsMap((current) => ({ ...current, [section._id]: [] }));
      setNewSectionTitle("");
      toast.success("Section added");
    } catch (error) {
      showError({ title: "The section wasn't added", error });
    } finally {
      setAddingSection(false);
    }
  }

  async function renameSection(section: Section, title: string) {
    try {
      const updated = await updateSection(section._id, { title });
      setSections((current) => current.map((item) => (item._id === section._id ? updated : item)));
      toast.success("Section renamed");
    } catch (error) {
      showError({ title: "The section wasn't renamed", error });
    }
  }

  async function removeSection(section: Section) {
    const count = lessonsMap[section._id]?.length ?? 0;
    const confirmed = await confirm({
      title: `Delete ${section.title}?`,
      description: count > 0 ? `Its ${plural(count, "lesson")} will be deleted too. This can't be undone.` : "This can't be undone.",
      confirmLabel: "Delete section",
      tone: "danger",
    });
    if (!confirmed) return;
    try {
      await deleteSection(section._id);
      setSections((current) => current.filter((item) => item._id !== section._id));
      setLessonsMap((current) => {
        const next = { ...current };
        delete next[section._id];
        return next;
      });
      toast.success("Section deleted");
    } catch (error) {
      showError({ title: "The section wasn't deleted", error });
    }
  }

  async function handleSectionDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const previous = sections;
    const reordered = arrayMove(
      sections,
      sections.findIndex((item) => item._id === active.id),
      sections.findIndex((item) => item._id === over.id)
    );
    setSections(reordered);
    try {
      await reorderSections(courseId, reordered.map((item, index) => ({ id: item._id, order: index + 1 })));
    } catch (error) {
      setSections(previous);
      showError({ title: "The new section order wasn't saved", error });
    }
  }

  async function renameLesson(sectionId: string, lesson: Lesson, title: string) {
    try {
      const updated = await updateLesson(lesson._id, { title });
      setLessonsMap((current) => ({ ...current, [sectionId]: current[sectionId].map((item) => (item._id === updated._id ? updated : item)) }));
      toast.success("Lesson renamed");
    } catch (error) {
      showError({ title: "The lesson wasn't renamed", error });
    }
  }

  async function removeLesson(sectionId: string, lesson: Lesson) {
    const confirmed = await confirm({
      title: `Delete ${lesson.title}?`,
      description: "Its content and quiz are deleted too. This can't be undone.",
      confirmLabel: "Delete lesson",
      tone: "danger",
    });
    if (!confirmed) return;
    try {
      await deleteLesson(lesson._id);
      setLessonsMap((current) => ({ ...current, [sectionId]: current[sectionId].filter((item) => item._id !== lesson._id) }));
      toast.success("Lesson deleted");
    } catch (error) {
      showError({ title: "The lesson wasn't deleted", error });
    }
  }

  async function handleLessonDragEnd(sectionId: string, event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const previous = lessonsMap[sectionId] ?? [];
    const reordered = arrayMove(
      previous,
      previous.findIndex((item) => item._id === active.id),
      previous.findIndex((item) => item._id === over.id)
    );
    setLessonsMap((current) => ({ ...current, [sectionId]: reordered }));
    try {
      await reorderLessons(sectionId, reordered.map((item, index) => ({ id: item._id, order: index + 1 })));
    } catch (error) {
      setLessonsMap((current) => ({ ...current, [sectionId]: previous }));
      showError({ title: "The new lesson order wasn't saved", error });
    }
  }

  return (
    <>
      <PageHeader
        back={{ href: "/admin/courses", label: "Courses" }}
        title={course.title}
        description={course.description}
        meta={
          <>
            <Badge>{levelName}</Badge>
            <Badge tone={course.isPublished ? "success" : "neutral"} dot>
              {course.isPublished ? "Published" : "Draft"}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {plural(sections.length, "section")}, {liveLessons} of {plural(allLessons.length, "lesson")} live
            </span>
          </>
        }
        actions={
          <>
            <Button variant="secondary" icon={<Pencil />} onClick={openDetails}>
              Edit details
            </Button>
            <Button variant={course.isPublished ? "secondary" : "primary"} loading={publishing} onClick={togglePublish}>
              {course.isPublished ? "Unpublish" : "Publish course"}
            </Button>
          </>
        }
      />

      <section aria-labelledby="curriculum-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="curriculum-heading" className="text-lg font-semibold text-foreground">
            Curriculum
          </h2>
          <p className="text-sm text-muted-foreground">Drag the handle to reorder sections and lessons.</p>
        </div>

        <div className="mt-4">
          {sections.length === 0 ? (
            <EmptyState bordered icon={<Layers className="size-5" />} title="No sections yet" description="Add your first section below, then add lessons to it." />
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleSectionDragEnd}>
              <SortableContext items={sections.map((section) => section._id)} strategy={verticalListSortingStrategy}>
                <ol className="space-y-4">
                  {sections.map((section) => (
                    <SortableSection
                      key={section._id}
                      courseId={courseId}
                      section={section}
                      lessons={lessonsMap[section._id] ?? []}
                      onRename={(title) => renameSection(section, title)}
                      onDelete={() => removeSection(section)}
                      onRenameLesson={(lesson, title) => renameLesson(section._id, lesson, title)}
                      onDeleteLesson={(lesson) => removeLesson(section._id, lesson)}
                      onLessonDragEnd={(event) => handleLessonDragEnd(section._id, event)}
                    />
                  ))}
                </ol>
              </SortableContext>
            </DndContext>
          )}
        </div>

        <form onSubmit={addSection} className="mt-4 flex flex-col gap-3 rounded-lg border border-dashed border-border-strong p-4 sm:flex-row">
          <div className="flex-1">
            <Input
              aria-label="New section title"
              placeholder="New section title, for example Introduction"
              value={newSectionTitle}
              onChange={(event) => setNewSectionTitle(event.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary" icon={<Plus />} loading={addingSection} disabled={!newSectionTitle.trim()}>
            Add section
          </Button>
        </form>
      </section>

      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        dismissible={!savingDetails}
        size="lg"
        title="Course details"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDetailsOpen(false)} disabled={savingDetails}>
              Cancel
            </Button>
            <Button type="submit" form="course-details-form" loading={savingDetails}>
              Save changes
            </Button>
          </>
        }
      >
        <form id="course-details-form" onSubmit={saveDetails} className="space-y-5">
          <Field label="Thumbnail">
            {thumbPreview && <CourseThumb src={thumbPreview} alt="Thumbnail preview" className="mb-3 aspect-video w-full rounded-md border border-border" />}
            <FileDrop
              accept="image/*"
              disabled={savingDetails}
              progress={uploadProgress}
              selectedName={thumbFile?.name}
              selectedSize={thumbFile?.size}
              title={thumbPreview ? "Replace the thumbnail" : "Upload a thumbnail"}
              hint="PNG or JPG. A 16:9 image works best."
              onSelect={(file) => {
                setThumbFile(file);
                setThumbPreview(URL.createObjectURL(file));
              }}
            />
          </Field>
          <Field label="Title" htmlFor="details-title">
            <Input
              id="details-title"
              required
              value={details.title}
              onChange={(event) => setDetails((current) => ({ ...current, title: event.target.value }))}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Level" htmlFor="details-level">
              <Select
                id="details-level"
                value={details.levelId}
                onChange={(event) => setDetails((current) => ({ ...current, levelId: event.target.value }))}
              >
                {levels.map((level) => (
                  <option key={level._id} value={level._id}>
                    {level.name}
                    {level.isActive ? "" : " (inactive)"}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Display order" htmlFor="details-order">
              <Input
                id="details-order"
                type="number"
                min={1}
                value={details.order}
                onChange={(event) => setDetails((current) => ({ ...current, order: event.target.value }))}
              />
            </Field>
          </div>
          <Field label="Description" htmlFor="details-description" optional>
            <Textarea
              id="details-description"
              rows={3}
              value={details.description}
              onChange={(event) => setDetails((current) => ({ ...current, description: event.target.value }))}
            />
          </Field>
        </form>
      </Dialog>
    </>
  );
}

interface SortableSectionProps {
  courseId: string;
  section: Section;
  lessons: Lesson[];
  onRename: (title: string) => void;
  onDelete: () => void;
  onRenameLesson: (lesson: Lesson, title: string) => void;
  onDeleteLesson: (lesson: Lesson) => void;
  onLessonDragEnd: (event: DragEndEvent) => void;
}

function SortableSection({ courseId, section, lessons, onRename, onDelete, onRenameLesson, onDeleteLesson, onLessonDragEnd }: SortableSectionProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: section._id });
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("rounded-lg border bg-surface", isDragging ? "relative z-10 border-primary shadow-overlay" : "border-border")}
    >
      <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Reorder section ${section.title}`}
          className="cursor-grab touch-none rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
        >
          <GripVertical />
        </button>
        <InlineTitle value={section.title} label={`section ${section.title}`} onSave={onRename} className="font-semibold text-foreground" />
        <span className="hidden shrink-0 text-sm text-muted-foreground sm:inline">{plural(lessons.length, "lesson")}</span>
        <IconButton size="sm" variant="danger-ghost" label={`Delete section ${section.title}`} icon={<Trash />} onClick={onDelete} />
      </div>

      <div className="p-3">
        {lessons.length === 0 ? (
          <p className="px-2 py-2 text-sm text-muted-foreground">No lessons in this section yet.</p>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onLessonDragEnd}>
            <SortableContext items={lessons.map((lesson) => lesson._id)} strategy={verticalListSortingStrategy}>
              <ul className="space-y-1.5">
                {lessons.map((lesson) => (
                  <SortableLesson
                    key={lesson._id}
                    lesson={lesson}
                    onRename={(title) => onRenameLesson(lesson, title)}
                    onDelete={() => onDeleteLesson(lesson)}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}
        <ButtonLink href={`/admin/courses/${courseId}/sections/${section._id}/lessons/new`} variant="ghost" size="sm" icon={<Plus />} className="mt-2">
          Add lesson
        </ButtonLink>
      </div>
    </li>
  );
}

function SortableLesson({ lesson, onRename, onDelete }: { lesson: Lesson; onRename: (title: string) => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: lesson._id });
  const Icon = typeIcons[lesson.contentType] ?? FileText;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-center gap-2 rounded-md border px-2 py-1.5",
        isDragging ? "relative z-10 border-primary bg-surface shadow-overlay" : "border-border bg-background"
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Reorder lesson ${lesson.title}`}
        className="cursor-grab touch-none rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
      >
        <GripVertical />
      </button>
      <Icon className="text-muted-foreground" />
      <span className="sr-only">{typeLabels[lesson.contentType] ?? "Lesson"}</span>
      <InlineTitle value={lesson.title} label={`lesson ${lesson.title}`} href={`/admin/lessons/${lesson._id}`} onSave={onRename} className="text-sm font-medium text-foreground" />
      <div className="flex shrink-0 items-center gap-1.5">
        {lesson.isFree && (
          <Badge tone="success" className="hidden sm:inline-flex">
            Free preview
          </Badge>
        )}
        <Badge tone={lesson.isPublished ? "success" : "neutral"} dot>
          {lesson.isPublished ? "Live" : "Draft"}
        </Badge>
      </div>
      <Link href={`/admin/lessons/${lesson._id}`} aria-label={`Edit ${lesson.title}`} title="Edit lesson" className={iconButtonClasses({ size: "sm" })}>
        <ChevronRight />
      </Link>
      <IconButton size="sm" variant="danger-ghost" label={`Delete ${lesson.title}`} icon={<Trash />} onClick={onDelete} />
    </li>
  );
}

interface InlineTitleProps {
  value: string;
  label: string;
  href?: string;
  onSave: (title: string) => void;
  className?: string;
}

/** Shows a title with a rename button. Enter saves, Esc cancels. */
function InlineTitle({ value, label, href, onSave, className }: InlineTitleProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function commit() {
    const next = draft.trim();
    setEditing(false);
    if (next && next !== value) onSave(next);
  }

  if (editing) {
    return (
      <form
        className="flex min-w-0 flex-1 items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          commit();
        }}
      >
        <div className="min-w-0 flex-1">
          <Input
            size="sm"
            autoFocus
            aria-label={`New name for ${label}`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                setEditing(false);
              }
            }}
          />
        </div>
        <Button type="submit" size="sm">
          Save
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
          Cancel
        </Button>
      </form>
    );
  }

  return (
    <div className="flex min-w-0 flex-1 items-center gap-1">
      {href ? (
        <Link href={href} className={cn("truncate hover:text-primary", className)}>
          {value}
        </Link>
      ) : (
        <span className={cn("truncate", className)}>{value}</span>
      )}
      <IconButton
        size="sm"
        label={`Rename ${label}`}
        icon={<Pencil className="size-3.5" />}
        onClick={() => {
          setDraft(value);
          setEditing(true);
        }}
      />
    </div>
  );
}
'@

Write-ProjectFile "app/admin/courses/[courseId]/sections/[sectionId]/lessons/new/page.tsx" @'
"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { FileDrop } from "@/components/admin/FileDrop";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { Button, Card, CardHeader, CheckboxField, Field, Input, PageHeader, SegmentedControl, useErrorDialog } from "@/components/ui";
import { createLesson, uploadLessonFile, type ContentType } from "@/lib/api/lessons";
import { errorMessage } from "@/lib/utils";

const contentTypes = [
  { value: "video", label: "Video" },
  { value: "text", label: "Reading" },
  { value: "file", label: "File" },
] as const;

export default function CreateLessonPage() {
  const { courseId, sectionId } = useParams() as { courseId: string; sectionId: string };
  const router = useRouter();
  const showError = useErrorDialog();

  const [title, setTitle] = useState("");
  const [contentType, setContentType] = useState<ContentType>("video");
  const [duration, setDuration] = useState("");
  const [isFree, setIsFree] = useState(false);
  const [textContent, setTextContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);

  function changeType(next: ContentType) {
    setContentType(next);
    setFile(null);
    setFileError("");
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    if (contentType !== "text" && !file) {
      setFileError(contentType === "video" ? "Choose a video to upload." : "Choose a file to upload.");
      return;
    }

    setSaving(true);
    let createdId: string | null = null;
    try {
      const lesson = await createLesson(sectionId, {
        title: title.trim(),
        contentType,
        courseId,
        estimatedDuration: duration ? parseInt(duration, 10) : undefined,
        isFree,
        textContent: contentType === "text" ? textContent : undefined,
      });
      createdId = lesson._id;

      if (contentType !== "text" && file) {
        setProgress(0);
        await uploadLessonFile(lesson._id, file, contentType === "video" ? "video" : "file", setProgress);
      }

      toast.success("Lesson created");
      router.push(`/admin/courses/${courseId}`);
    } catch (error) {
      setSaving(false);
      setProgress(null);
      if (createdId) {
        const id = createdId;
        showError({
          title: "The lesson was created, but the upload didn't finish",
          message: `${errorMessage(error)} Open the lesson to upload the file again.`,
          actionLabel: "Open lesson",
          onAction: () => router.push(`/admin/lessons/${id}`),
        });
      } else {
        showError({ title: "The lesson wasn't created", error });
      }
    }
  }

  return (
    <>
      <PageHeader
        back={{ href: `/admin/courses/${courseId}`, label: "Course builder" }}
        title="New lesson"
        description="Add the content now. You can publish the lesson from its editor when it's ready."
      />

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card>
          <CardHeader
            title="Content"
            action={<SegmentedControl label="Lesson type" value={contentType} onChange={changeType} options={contentTypes} />}
          />
          <div className="mt-5">
            {contentType === "text" ? (
              <MarkdownEditor value={textContent} onChange={setTextContent} />
            ) : (
              <>
                <FileDrop
                  accept={contentType === "video" ? "video/*" : undefined}
                  disabled={saving}
                  progress={progress}
                  selectedName={file?.name}
                  selectedSize={file?.size}
                  title={contentType === "video" ? "Upload a video" : "Upload a file"}
                  hint={contentType === "video" ? "MP4, MOV or WebM, up to 500 MB" : "Any file type, up to 20 MB"}
                  onSelect={(selected) => {
                    setFile(selected);
                    setFileError("");
                  }}
                />
                {fileError && <p className="mt-2 text-sm text-danger">{fileError}</p>}
              </>
            )}
          </div>
        </Card>

        <Card className="space-y-4 self-start">
          <h2 className="text-base font-semibold text-foreground">Details</h2>
          <Field label="Title" htmlFor="lesson-title">
            <Input
              id="lesson-title"
              required
              placeholder="What is a neural network?"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </Field>
          <Field label="Duration in minutes" htmlFor="lesson-duration" optional>
            <Input id="lesson-duration" type="number" min={1} placeholder="10" value={duration} onChange={(event) => setDuration(event.target.value)} />
          </Field>
          <CheckboxField
            label="Free preview"
            description="Marked as a free preview in the course outline."
            checked={isFree}
            onChange={(event) => setIsFree(event.target.checked)}
          />
          <Button type="submit" fullWidth loading={saving}>
            {progress !== null ? `Uploading ${progress}%` : "Create lesson"}
          </Button>
        </Card>
      </form>
    </>
  );
}
'@

Write-ProjectFile "app/admin/lessons/[lessonId]/page.tsx" @'
"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import QuizQuestionEditor from "@/components/QuizQuestionEditor";
import { FileDrop } from "@/components/admin/FileDrop";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CheckboxField,
  EmptyState,
  ErrorState,
  Field,
  Input,
  PageHeader,
  PageLoader,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { ListChecks, Paperclip, Plus } from "@/components/ui/icons";
import { createAssessment, getAssessment, type Assessment } from "@/lib/api/assessments";
import { getLesson, updateLesson, uploadLessonFile, type Lesson, type UpdateLessonPayload } from "@/lib/api/lessons";
import { errorMessage, formatDate } from "@/lib/utils";

const typeLabels: Record<string, string> = { video: "Video", text: "Reading", file: "File" };

export default function LessonEditorPage() {
  const { lessonId } = useParams() as { lessonId: string };
  const confirm = useConfirm();
  const showError = useErrorDialog();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [failed, setFailed] = useState(false);
  const [title, setTitle] = useState("");
  const [isFree, setIsFree] = useState(false);
  const [duration, setDuration] = useState("");
  const [textContent, setTextContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [addingQuiz, setAddingQuiz] = useState(false);

  const syncForm = useCallback((source: Lesson) => {
    setTitle(source.title);
    setIsFree(source.isFree);
    setDuration(source.estimatedDuration ? String(source.estimatedDuration) : "");
    setTextContent(source.textContent ?? "");
  }, []);

  const load = useCallback(async () => {
    try {
      const data = await getLesson(lessonId);
      setLesson(data);
      syncForm(data);
      setAssessment(await getAssessment(lessonId).catch(() => null));
    } catch {
      setFailed(true);
    }
  }, [lessonId, syncForm]);

  useEffect(() => {
    load();
  }, [load]);

  const dirty =
    lesson !== null &&
    (title !== lesson.title ||
      isFree !== lesson.isFree ||
      duration !== (lesson.estimatedDuration ? String(lesson.estimatedDuration) : "") ||
      (lesson.contentType === "text" && textContent !== (lesson.textContent ?? "")));

  // Warn before leaving the page with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  if (failed) {
    return (
      <Card>
        <ErrorState
          title="This lesson didn't load"
          onRetry={() => {
            setFailed(false);
            load();
          }}
        />
      </Card>
    );
  }

  if (!lesson) return <PageLoader />;

  const kind = lesson.contentType === "video" ? "video" : "file";
  const hasMedia = Boolean(lesson.videoUrl || lesson.fileUrl);

  async function save(event?: FormEvent) {
    event?.preventDefault();
    if (!lesson) return;
    setSaving(true);
    try {
      const payload: UpdateLessonPayload = {
        title: title.trim() || lesson.title,
        isFree,
        estimatedDuration: duration ? parseInt(duration, 10) : undefined,
      };
      if (lesson.contentType === "text") payload.textContent = textContent;
      const updated = await updateLesson(lesson._id, payload);
      setLesson(updated);
      syncForm(updated);
      toast.success("Lesson saved");
    } catch (error) {
      showError({ title: "The lesson wasn't saved", error, actionLabel: "Try again", onAction: () => save() });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish() {
    if (!lesson) return;
    if (lesson.isPublished) {
      const confirmed = await confirm({
        title: "Unpublish this lesson?",
        description: "Learners won't see it until you publish it again.",
        confirmLabel: "Unpublish",
      });
      if (!confirmed) return;
    }
    setPublishing(true);
    try {
      const updated = await updateLesson(lesson._id, { isPublished: !lesson.isPublished });
      setLesson(updated);
      toast.success(updated.isPublished ? "Lesson published" : "Lesson unpublished");
    } catch (error) {
      showError({
        title: lesson.isPublished ? "The lesson wasn't unpublished" : "The lesson wasn't published",
        message: errorMessage(error, "Add content to the lesson first, then try again."),
      });
    } finally {
      setPublishing(false);
    }
  }

  async function upload(file: File) {
    if (!lesson) return;
    setUploadProgress(0);
    try {
      const updated = await uploadLessonFile(lesson._id, file, kind, setUploadProgress);
      setLesson(updated);
      toast.success(kind === "video" ? "Video uploaded" : "File uploaded");
    } catch (error) {
      showError({ title: "The upload didn't finish", error });
    } finally {
      setUploadProgress(null);
    }
  }

  async function addQuiz() {
    if (!lesson) return;
    setAddingQuiz(true);
    try {
      const created = await createAssessment(lesson._id, {
        courseId: lesson.courseId,
        type: "quiz",
        title: `${lesson.title} quiz`,
        passMark: 80,
      });
      setAssessment(created);
      toast.success("Quiz added");
    } catch (error) {
      showError({ title: "The quiz wasn't added", error });
    } finally {
      setAddingQuiz(false);
    }
  }

  const fileName = lesson.fileUrl ? lesson.fileUrl.split("/").pop()?.split("?")[0] ?? "Lesson file" : "";

  return (
    <>
      <PageHeader
        back={{ href: `/admin/courses/${lesson.courseId}`, label: "Course builder" }}
        title={lesson.title}
        meta={
          <>
            <Badge>{typeLabels[lesson.contentType] ?? lesson.contentType}</Badge>
            <Badge tone={lesson.isPublished ? "success" : "neutral"} dot>
              {lesson.isPublished ? "Live" : "Draft"}
            </Badge>
            {lesson.isFree && <Badge tone="success">Free preview</Badge>}
          </>
        }
        actions={
          <Button
            variant={lesson.isPublished ? "secondary" : "primary"}
            loading={publishing}
            disabled={dirty}
            title={dirty ? "Save your changes first" : undefined}
            onClick={togglePublish}
          >
            {lesson.isPublished ? "Unpublish" : "Publish lesson"}
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader title="Content" description={lesson.contentType === "text" ? "Written in Markdown." : undefined} />
            <div className="mt-5 space-y-4">
              {lesson.contentType === "text" ? (
                <MarkdownEditor value={textContent} onChange={setTextContent} />
              ) : (
                <>
                  {lesson.videoUrl && (
                    <video src={lesson.videoUrl} controls className="aspect-video w-full rounded-lg border border-border bg-black" />
                  )}
                  {lesson.fileUrl && !lesson.videoUrl && (
                    <div className="flex items-center gap-3 rounded-md border border-border p-3">
                      <Paperclip className="text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{fileName}</span>
                      <a href={lesson.fileUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary hover:underline">
                        Open
                      </a>
                    </div>
                  )}
                  <FileDrop
                    accept={kind === "video" ? "video/*" : undefined}
                    progress={uploadProgress}
                    title={hasMedia ? `Replace the ${kind}` : `Upload a ${kind}`}
                    hint={kind === "video" ? "MP4, MOV or WebM, up to 500 MB" : "Any file type, up to 20 MB"}
                    onSelect={upload}
                  />
                </>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Quiz"
              description="Shown to learners after the lesson content."
              action={
                assessment ? (
                  <Badge tone="success" dot>
                    On
                  </Badge>
                ) : undefined
              }
            />
            <div className="mt-5">
              {assessment ? (
                <QuizQuestionEditor lessonId={lessonId} assessmentId={assessment._id} onDelete={() => setAssessment(null)} />
              ) : (
                <EmptyState
                  bordered
                  icon={<ListChecks className="size-5" />}
                  title="No quiz on this lesson"
                  description="Add a short quiz to check understanding before learners move on."
                  action={
                    <Button icon={<Plus />} loading={addingQuiz} onClick={addQuiz}>
                      Add a quiz
                    </Button>
                  }
                />
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <form id="lesson-settings" onSubmit={save} className="space-y-4">
              <h2 className="text-base font-semibold text-foreground">Settings</h2>
              <Field label="Title" htmlFor="lesson-title">
                <Input id="lesson-title" required value={title} onChange={(event) => setTitle(event.target.value)} />
              </Field>
              <Field label="Duration in minutes" htmlFor="lesson-duration" optional>
                <Input id="lesson-duration" type="number" min={1} placeholder="10" value={duration} onChange={(event) => setDuration(event.target.value)} />
              </Field>
              <CheckboxField
                label="Free preview"
                description="Marked as a free preview in the course outline."
                checked={isFree}
                onChange={(event) => setIsFree(event.target.checked)}
              />
            </form>
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-foreground">Details</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <InfoRow label="Type" value={typeLabels[lesson.contentType] ?? lesson.contentType} />
              <InfoRow label="Status" value={lesson.isPublished ? "Live" : "Draft"} />
              {lesson.estimatedDuration ? <InfoRow label="Duration" value={`${lesson.estimatedDuration} min`} /> : null}
              {lesson.videoDuration ? <InfoRow label="Video length" value={`${Math.round(lesson.videoDuration / 60)} min`} /> : null}
              <InfoRow label="Created" value={formatDate(lesson.createdAt)} />
            </dl>
          </Card>
        </div>
      </div>

      {dirty && (
        <div className="sticky bottom-0 z-10 mt-6 flex flex-wrap items-center justify-end gap-3 rounded-lg border border-border bg-surface p-4 shadow-overlay">
          <span className="mr-auto text-sm font-medium text-warning">You have unsaved changes</span>
          <Button variant="secondary" disabled={saving} onClick={() => syncForm(lesson)}>
            Discard
          </Button>
          <Button loading={saving} onClick={() => save()}>
            Save changes
          </Button>
        </div>
      )}
    </>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground">{value}</dd>
    </div>
  );
}
'@

Write-ProjectFile "components/QuizQuestionEditor.tsx" @'
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  CheckboxField,
  ErrorState,
  Field,
  IconButton,
  Input,
  SegmentedControl,
  Spinner,
  Textarea,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { Plus, Trash, X } from "@/components/ui/icons";
import { deleteAssessment, getAssessment, removeQuestionFromAssessment, updateAssessment, type Assessment } from "@/lib/api/assessments";
import { cn } from "@/lib/utils";

type QuestionType = "multiple_choice" | "true_false" | "fill_in_the_gap";

interface Option {
  id: string;
  text: string;
}

interface Draft {
  questionText: string;
  questionType: QuestionType;
  options: Option[];
  correctAnswer: string;
  explanation: string;
}

interface StoredQuestion {
  _id: string;
  questionText: string;
  questionType?: QuestionType;
}

const OPTION_IDS = ["a", "b", "c", "d", "e", "f"];

const typeOptions = [
  { value: "multiple_choice", label: "Multiple choice" },
  { value: "true_false", label: "True or false" },
  { value: "fill_in_the_gap", label: "Fill in the gap" },
] as const;

const typeLabels: Record<QuestionType, string> = {
  multiple_choice: "Multiple choice",
  true_false: "True or false",
  fill_in_the_gap: "Fill in the gap",
};

function newDraft(questionType: QuestionType = "multiple_choice"): Draft {
  return {
    questionText: "",
    questionType,
    options: OPTION_IDS.slice(0, 4).map((id) => ({ id, text: "" })),
    correctAnswer: "",
    explanation: "",
  };
}

interface QuizQuestionEditorProps {
  lessonId: string;
  assessmentId: string;
  onDelete?: () => void;
}

export default function QuizQuestionEditor({ lessonId, assessmentId, onDelete }: QuizQuestionEditorProps) {
  const confirm = useConfirm();
  const showError = useErrorDialog();

  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [failed, setFailed] = useState(false);
  const [settings, setSettings] = useState({ title: "", instructions: "", passMark: "80", isRequired: true });
  const [savingSettings, setSavingSettings] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => newDraft());
  const [draftError, setDraftError] = useState("");
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const data = await getAssessment(lessonId);
      setAssessment(data);
      if (data) {
        setSettings({ title: data.title, instructions: data.instructions ?? "", passMark: String(data.passMark), isRequired: data.isRequired });
      }
    } catch {
      setFailed(true);
    }
  }, [lessonId]);

  useEffect(() => {
    load();
  }, [load, assessmentId]);

  if (failed) return <ErrorState title="The quiz didn't load" onRetry={load} />;

  if (!assessment) {
    return (
      <div role="status" className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
        <Spinner className="text-primary" />
        Loading the quiz
      </div>
    );
  }

  const questions = (assessment.questions ?? []) as StoredQuestion[];
  const settingsDirty =
    settings.title !== assessment.title ||
    settings.instructions !== (assessment.instructions ?? "") ||
    settings.passMark !== String(assessment.passMark) ||
    settings.isRequired !== assessment.isRequired;

  async function saveSettings(event: FormEvent) {
    event.preventDefault();
    if (!assessment) return;
    setSavingSettings(true);
    try {
      const passMark = Math.min(100, Math.max(1, parseInt(settings.passMark, 10) || assessment.passMark));
      const updated = await updateAssessment(assessment._id, {
        title: settings.title.trim() || assessment.title,
        instructions: settings.instructions.trim() || undefined,
        passMark,
        isRequired: settings.isRequired,
      });
      setAssessment(updated);
      setSettings({ title: updated.title, instructions: updated.instructions ?? "", passMark: String(updated.passMark), isRequired: updated.isRequired });
      toast.success("Quiz settings saved");
    } catch (error) {
      showError({ title: "The quiz settings weren't saved", error });
    } finally {
      setSavingSettings(false);
    }
  }

  async function removeQuiz() {
    if (!assessment) return;
    const confirmed = await confirm({
      title: "Delete this quiz?",
      description: "All of its questions are deleted too. This can't be undone.",
      confirmLabel: "Delete quiz",
      tone: "danger",
    });
    if (!confirmed) return;
    setDeleting(true);
    try {
      await deleteAssessment(assessment._id);
      toast.success("Quiz deleted");
      onDelete?.();
    } catch (error) {
      setDeleting(false);
      showError({ title: "The quiz wasn't deleted", error });
    }
  }

  async function removeQuestion(question: StoredQuestion) {
    if (!assessment) return;
    const confirmed = await confirm({
      title: "Remove this question?",
      description: question.questionText,
      confirmLabel: "Remove question",
      tone: "danger",
    });
    if (!confirmed) return;
    setRemovingId(question._id);
    try {
      setAssessment(await removeQuestionFromAssessment(assessment._id, question._id));
      toast.success("Question removed");
    } catch (error) {
      showError({ title: "The question wasn't removed", error });
    } finally {
      setRemovingId(null);
    }
  }

  function updateOption(id: string, text: string) {
    setDraft((current) => ({ ...current, options: current.options.map((option) => (option.id === id ? { ...option, text } : option)) }));
  }

  function addOption() {
    setDraft((current) => {
      const nextId = OPTION_IDS.find((id) => !current.options.some((option) => option.id === id));
      return nextId ? { ...current, options: [...current.options, { id: nextId, text: "" }] } : current;
    });
  }

  function removeOption(id: string) {
    setDraft((current) => ({
      ...current,
      options: current.options.filter((option) => option.id !== id),
      correctAnswer: current.correctAnswer === id ? "" : current.correctAnswer,
    }));
  }

  async function addQuestion(event: FormEvent) {
    event.preventDefault();
    if (!assessment) return;
    setDraftError("");

    if (!draft.questionText.trim()) return setDraftError("Write the question first.");
    if (draft.questionType === "multiple_choice") {
      const filled = draft.options.filter((option) => option.text.trim());
      if (filled.length < 2) return setDraftError("Add at least two answer options.");
      if (!draft.correctAnswer || !filled.some((option) => option.id === draft.correctAnswer)) {
        return setDraftError("Select which option is correct.");
      }
    }
    if (draft.questionType === "true_false" && !draft.correctAnswer) return setDraftError("Choose True or False as the correct answer.");
    if (draft.questionType === "fill_in_the_gap" && !draft.correctAnswer.trim()) return setDraftError("Enter the correct answer.");

    setAdding(true);
    try {
      const payload = {
        questionText: draft.questionText.trim(),
        questionType: draft.questionType,
        options:
          draft.questionType === "multiple_choice"
            ? draft.options.filter((option) => option.text.trim())
            : draft.questionType === "true_false"
              ? [
                  { id: "true", text: "True" },
                  { id: "false", text: "False" },
                ]
              : [],
        correctAnswer: draft.correctAnswer.trim(),
        explanation: draft.explanation.trim() || undefined,
      };
      const res = await fetch(`/api/admin/assessments/${assessment._id}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.message ?? "The question couldn't be added.");
      }
      setAssessment((await res.json()) as Assessment);
      setDraft(newDraft(draft.questionType));
      toast.success("Question added");
    } catch (error) {
      showError({ title: "The question wasn't added", error });
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={saveSettings} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
          <Field label="Quiz title" htmlFor="quiz-title">
            <Input id="quiz-title" value={settings.title} onChange={(event) => setSettings((current) => ({ ...current, title: event.target.value }))} />
          </Field>
          <Field label="Pass mark (%)" htmlFor="quiz-pass-mark">
            <Input
              id="quiz-pass-mark"
              type="number"
              min={1}
              max={100}
              value={settings.passMark}
              onChange={(event) => setSettings((current) => ({ ...current, passMark: event.target.value }))}
            />
          </Field>
        </div>
        <Field label="Instructions" htmlFor="quiz-instructions" optional>
          <Textarea
            id="quiz-instructions"
            rows={2}
            placeholder="Choose the best answer for each question."
            value={settings.instructions}
            onChange={(event) => setSettings((current) => ({ ...current, instructions: event.target.value }))}
          />
        </Field>
        <CheckboxField
          label="Learners must pass to complete the lesson"
          description="Turn this off to make the quiz optional."
          checked={settings.isRequired}
          onChange={(event) => setSettings((current) => ({ ...current, isRequired: event.target.checked }))}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="danger-ghost" icon={<Trash />} loading={deleting} onClick={removeQuiz}>
            Delete quiz
          </Button>
          <Button type="submit" variant={settingsDirty ? "primary" : "secondary"} disabled={!settingsDirty} loading={savingSettings}>
            {settingsDirty ? "Save quiz settings" : "Settings saved"}
          </Button>
        </div>
      </form>

      <section aria-labelledby="quiz-questions-heading">
        <h3 id="quiz-questions-heading" className="text-sm font-semibold text-foreground">
          Questions <span className="font-normal text-muted-foreground">({questions.length})</span>
        </h3>
        {questions.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No questions yet. Add the first one below.</p>
        ) : (
          <ol className="mt-3 divide-y divide-border rounded-md border border-border">
            {questions.map((question, index) => (
              <li key={question._id} className="flex items-start gap-3 p-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold tabular-nums text-muted-foreground">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">{question.questionText}</p>
                  {question.questionType && <Badge className="mt-1.5">{typeLabels[question.questionType] ?? question.questionType}</Badge>}
                </div>
                <IconButton
                  size="sm"
                  variant="danger-ghost"
                  label="Remove question"
                  icon={<Trash />}
                  loading={removingId === question._id}
                  onClick={() => removeQuestion(question)}
                />
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="add-question-heading" className="rounded-lg border border-border bg-background p-4 sm:p-5">
        <h3 id="add-question-heading" className="text-sm font-semibold text-foreground">
          Add a question
        </h3>
        <form onSubmit={addQuestion} className="mt-4 space-y-4">
          <SegmentedControl
            label="Question type"
            value={draft.questionType}
            options={typeOptions}
            onChange={(questionType) => {
              setDraft(newDraft(questionType));
              setDraftError("");
            }}
          />

          <Field label="Question" htmlFor="draft-question">
            <Textarea
              id="draft-question"
              rows={2}
              placeholder="What does a learning rate control?"
              value={draft.questionText}
              onChange={(event) => setDraft((current) => ({ ...current, questionText: event.target.value }))}
            />
          </Field>

          {draft.questionType === "multiple_choice" && (
            <fieldset>
              <legend className="text-sm font-medium text-foreground">Answer options</legend>
              <p className="text-sm text-muted-foreground">Select the correct one.</p>
              <div className="mt-3 space-y-2">
                {draft.options.map((option) => (
                  <div key={option.id} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="draft-correct-option"
                      aria-label={`Option ${option.id.toUpperCase()} is correct`}
                      checked={draft.correctAnswer === option.id}
                      onChange={() => setDraft((current) => ({ ...current, correctAnswer: option.id }))}
                      className="size-4 shrink-0 cursor-pointer"
                    />
                    <span className="w-4 text-xs font-semibold uppercase text-muted-foreground">{option.id}</span>
                    <div className="min-w-0 flex-1">
                      <Input
                        aria-label={`Option ${option.id.toUpperCase()}`}
                        placeholder={`Option ${option.id.toUpperCase()}`}
                        value={option.text}
                        onChange={(event) => updateOption(option.id, event.target.value)}
                      />
                    </div>
                    {draft.options.length > 2 && (
                      <IconButton size="sm" label={`Remove option ${option.id.toUpperCase()}`} icon={<X />} onClick={() => removeOption(option.id)} />
                    )}
                  </div>
                ))}
              </div>
              {draft.options.length < OPTION_IDS.length && (
                <Button variant="ghost" size="sm" icon={<Plus />} className="mt-2" onClick={addOption}>
                  Add option
                </Button>
              )}
            </fieldset>
          )}

          {draft.questionType === "true_false" && (
            <fieldset>
              <legend className="text-sm font-medium text-foreground">Correct answer</legend>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                {["true", "false"].map((value) => (
                  <label
                    key={value}
                    className="flex cursor-pointer items-center gap-3 rounded-md border border-border bg-surface p-3 text-sm transition-colors hover:border-border-strong has-checked:border-primary has-checked:bg-primary-soft"
                  >
                    <input
                      type="radio"
                      name="draft-true-false"
                      checked={draft.correctAnswer === value}
                      onChange={() => setDraft((current) => ({ ...current, correctAnswer: value }))}
                      className="size-4 shrink-0 cursor-pointer"
                    />
                    <span className="text-foreground">{value === "true" ? "True" : "False"}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {draft.questionType === "fill_in_the_gap" && (
            <Field label="Correct answer" htmlFor="draft-answer" hint="Learners' answers are matched without regard to capital letters.">
              <Input
                id="draft-answer"
                value={draft.correctAnswer}
                onChange={(event) => setDraft((current) => ({ ...current, correctAnswer: event.target.value }))}
              />
            </Field>
          )}

          <Field label="Explanation" htmlFor="draft-explanation" optional hint="Shown to learners after they submit.">
            <Textarea
              id="draft-explanation"
              rows={2}
              value={draft.explanation}
              onChange={(event) => setDraft((current) => ({ ...current, explanation: event.target.value }))}
            />
          </Field>

          {draftError && <p className={cn("text-sm text-danger")}>{draftError}</p>}

          <Button type="submit" icon={<Plus />} loading={adding}>
            Add question
          </Button>
        </form>
      </section>
    </div>
  );
}
'@

Write-ProjectFile "components/admin/QuestionBank.tsx" @'
"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import {
  Alert,
  Badge,
  Button,
  Card,
  CheckboxField,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  IconButton,
  Input,
  PageHeader,
  PageLoader,
  SegmentedControl,
  Select,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Textarea,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { Check, ListChecks, Pencil, Plus, Sparkles, Trash } from "@/components/ui/icons";
import {
  activateQuestion,
  createQuestion,
  deleteQuestion,
  generateQuestions,
  getQuestions,
  updateQuestion,
  type CreateQuestionPayload,
  type GradingStrategy,
  type PlacementQuestion,
  type QuestionOption,
  type QuestionType,
} from "@/lib/api/placement-questions";
import { cn, plural } from "@/lib/utils";

interface QuestionForm {
  questionText: string;
  questionType: QuestionType;
  options: QuestionOption[];
  correctAnswer: string;
  gradingStrategy: GradingStrategy;
  explanation: string;
  difficultyEstimate: string;
  isActive: boolean;
}

const blankOptions = (): QuestionOption[] => ["a", "b", "c", "d"].map((id) => ({ id, text: "", isCorrect: false }));

const emptyForm = (): QuestionForm => ({
  questionText: "",
  questionType: "multiple_choice",
  options: blankOptions(),
  correctAnswer: "",
  gradingStrategy: "exact",
  explanation: "",
  difficultyEstimate: "3",
  isActive: true,
});

const typeOptions = [
  { value: "multiple_choice", label: "Multiple choice" },
  { value: "fill_in_the_gap", label: "Fill in the gap" },
] as const;

const typeLabels: Record<QuestionType, string> = { multiple_choice: "Multiple choice", fill_in_the_gap: "Fill in the gap" };
const gradingLabels: Record<GradingStrategy, string> = { exact: "Exact match", fuzzy: "Close match", ai: "Graded by AI" };

interface QuestionBankProps {
  /** Level or skill id the questions belong to */
  ownerId: string;
  title: string;
  description?: string;
  back: { href: string; label: string };
  meta?: ReactNode;
  /** Used in the AI dialog, e.g. "the Beginner level" */
  aiSubject: string;
  emptyDescription: string;
}

/** Shared question bank for level placement questions and skill pre-test questions. */
export function QuestionBank({ ownerId, title, description, back, meta, aiSubject, emptyDescription }: QuestionBankProps) {
  const confirm = useConfirm();
  const showError = useErrorDialog();

  const [questions, setQuestions] = useState<PlacementQuestion[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<PlacementQuestion | null>(null);
  const [form, setForm] = useState<QuestionForm>(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiCount, setAiCount] = useState("5");
  const [aiTypes, setAiTypes] = useState<QuestionType[]>(["multiple_choice"]);
  const [generating, setGenerating] = useState(false);
  const [review, setReview] = useState<PlacementQuestion[]>([]);

  const load = useCallback(async () => {
    try {
      setQuestions(await getQuestions(ownerId));
    } catch {
      setFailed(true);
    }
  }, [ownerId]);

  useEffect(() => {
    load();
  }, [load]);

  function replaceQuestion(updated: PlacementQuestion) {
    setQuestions((current) => (current ?? []).map((item) => (item._id === updated._id ? updated : item)));
  }

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setFormError("");
    setEditorOpen(true);
  }

  function openEdit(question: PlacementQuestion) {
    setEditing(question);
    setForm({
      questionText: question.questionText,
      questionType: question.questionType,
      options: question.options?.length > 0 ? question.options : blankOptions(),
      correctAnswer: question.correctAnswer ?? "",
      gradingStrategy: question.gradingStrategy ?? "exact",
      explanation: question.explanation ?? "",
      difficultyEstimate: String(question.difficultyEstimate ?? 3),
      isActive: question.isActive,
    });
    setFormError("");
    setEditorOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setFormError("");
    if (form.questionType === "multiple_choice" && !form.options.some((option) => option.isCorrect)) {
      setFormError("Mark the correct answer by selecting its circle.");
      return;
    }
    setSaving(true);
    const payload: CreateQuestionPayload = {
      levelId: ownerId,
      questionText: form.questionText.trim(),
      questionType: form.questionType,
      options: form.questionType === "multiple_choice" ? form.options : [],
      correctAnswer: form.questionType === "fill_in_the_gap" ? form.correctAnswer.trim() : undefined,
      gradingStrategy: form.questionType === "fill_in_the_gap" ? form.gradingStrategy : undefined,
      explanation: form.explanation.trim() || undefined,
      difficultyEstimate: parseInt(form.difficultyEstimate, 10) || 3,
      isActive: form.isActive,
    };
    try {
      if (editing) {
        const { levelId: owner, ...update } = payload;
        void owner;
        replaceQuestion(await updateQuestion(editing._id, update));
        toast.success("Question saved");
      } else {
        const created = await createQuestion(payload);
        setQuestions((current) => [created, ...(current ?? [])]);
        toast.success("Question created");
      }
      setEditorOpen(false);
    } catch (error) {
      showError({ title: editing ? "The question wasn't saved" : "The question wasn't created", error });
    } finally {
      setSaving(false);
    }
  }

  async function remove(question: PlacementQuestion) {
    const confirmed = await confirm({
      title: "Delete this question?",
      description: question.questionText,
      confirmLabel: "Delete question",
      tone: "danger",
    });
    if (!confirmed) return;
    setBusyId(question._id);
    try {
      await deleteQuestion(question._id);
      setQuestions((current) => (current ?? []).filter((item) => item._id !== question._id));
      setReview((current) => current.filter((item) => item._id !== question._id));
      toast.success("Question deleted");
    } catch (error) {
      showError({ title: "The question wasn't deleted", error });
    } finally {
      setBusyId(null);
    }
  }

  async function activate(question: PlacementQuestion) {
    setBusyId(question._id);
    try {
      const updated = await activateQuestion(question._id);
      replaceQuestion(updated);
      setReview((current) => current.filter((item) => item._id !== question._id));
      toast.success("Question activated");
    } catch (error) {
      showError({ title: "The question wasn't activated", error });
    } finally {
      setBusyId(null);
    }
  }

  async function generate(event: FormEvent) {
    event.preventDefault();
    if (aiTypes.length === 0) return;
    setGenerating(true);
    try {
      const generated = await generateQuestions({
        levelId: ownerId,
        count: Math.min(20, Math.max(1, parseInt(aiCount, 10) || 5)),
        questionTypes: aiTypes,
      });
      setReview(generated);
      setQuestions((current) => {
        const existing = new Set((current ?? []).map((item) => item._id));
        return [...generated.filter((item) => !existing.has(item._id)), ...(current ?? [])];
      });
      toast.success(`${plural(generated.length, "question")} generated`);
    } catch (error) {
      showError({ title: "Questions weren't generated", error });
    } finally {
      setGenerating(false);
    }
  }

  const total = questions?.length ?? 0;
  const active = questions?.filter((question) => question.isActive).length ?? 0;

  return (
    <>
      <PageHeader
        back={back}
        title={title}
        description={description}
        meta={
          <>
            {meta}
            <Badge>{plural(total, "question")}</Badge>
            <Badge tone="success">{active} active</Badge>
            {total - active > 0 && <Badge tone="warning">{total - active} inactive</Badge>}
          </>
        }
        actions={
          <>
            <Button variant="secondary" icon={<Sparkles />} onClick={() => setAiOpen(true)}>
              Generate with AI
            </Button>
            <Button icon={<Plus />} onClick={openCreate}>
              Add question
            </Button>
          </>
        }
      />

      {failed ? (
        <Card>
          <ErrorState
            title="Questions didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      ) : !questions ? (
        <PageLoader />
      ) : questions.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ListChecks className="size-5" />}
            title="No questions yet"
            description={emptyDescription}
            action={
              <>
                <Button icon={<Plus />} onClick={openCreate}>
                  Add question
                </Button>
                <Button variant="secondary" icon={<Sparkles />} onClick={() => setAiOpen(true)}>
                  Generate with AI
                </Button>
              </>
            }
          />
        </Card>
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>Question</TH>
              <TH>Type</TH>
              <TH>Difficulty</TH>
              <TH>Status</TH>
              <TH align="right">
                <span className="sr-only">Actions</span>
              </TH>
            </tr>
          </THead>
          <TBody>
            {questions.map((question) => (
              <TR key={question._id}>
                <TD>
                  <p className="line-clamp-2 max-w-xl font-medium text-foreground">{question.questionText}</p>
                  {question.explanation && <p className="mt-0.5 line-clamp-1 max-w-xl text-sm text-muted-foreground">{question.explanation}</p>}
                </TD>
                <TD label="Type">
                  <Badge>{typeLabels[question.questionType] ?? question.questionType}</Badge>
                </TD>
                <TD label="Difficulty">
                  <Difficulty value={question.difficultyEstimate} />
                </TD>
                <TD label="Status">
                  {question.isActive ? (
                    <Badge tone="success" dot>
                      Active
                    </Badge>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Badge tone="warning" dot>
                        Inactive
                      </Badge>
                      <Button size="sm" variant="ghost" disabled={busyId === question._id} onClick={() => activate(question)}>
                        Activate
                      </Button>
                    </span>
                  )}
                </TD>
                <TD>
                  <div className="flex items-center justify-end gap-1 pt-2 md:pt-0">
                    <IconButton label="Edit question" icon={<Pencil />} onClick={() => openEdit(question)} />
                    <IconButton
                      label="Delete question"
                      variant="danger-ghost"
                      icon={<Trash />}
                      loading={busyId === question._id}
                      onClick={() => remove(question)}
                    />
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}

      {/* Create and edit */}
      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        dismissible={!saving}
        placement="right"
        size="lg"
        title={editing ? "Edit question" : "New question"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditorOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="question-form" loading={saving}>
              {editing ? "Save changes" : "Create question"}
            </Button>
          </>
        }
      >
        <form id="question-form" onSubmit={save} className="space-y-5">
          <SegmentedControl
            label="Question type"
            value={form.questionType}
            options={typeOptions}
            onChange={(questionType) => setForm((current) => ({ ...current, questionType }))}
          />

          <Field label="Question" htmlFor="question-text">
            <Textarea
              id="question-text"
              required
              rows={3}
              placeholder="Write the question"
              value={form.questionText}
              onChange={(event) => setForm((current) => ({ ...current, questionText: event.target.value }))}
              data-autofocus=""
            />
          </Field>

          {form.questionType === "multiple_choice" ? (
            <fieldset>
              <legend className="text-sm font-medium text-foreground">Options</legend>
              <p className="text-sm text-muted-foreground">Select the circle next to the correct answer.</p>
              <div className="mt-3 space-y-2">
                {form.options.map((option, index) => (
                  <div key={option.id} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="question-correct"
                      aria-label={`Option ${option.id.toUpperCase()} is correct`}
                      checked={option.isCorrect}
                      onChange={() =>
                        setForm((current) => ({
                          ...current,
                          options: current.options.map((item, itemIndex) => ({ ...item, isCorrect: itemIndex === index })),
                        }))
                      }
                      className="size-4 shrink-0 cursor-pointer"
                    />
                    <span className="w-4 text-xs font-semibold uppercase text-muted-foreground">{option.id}</span>
                    <div className="min-w-0 flex-1">
                      <Input
                        required
                        aria-label={`Option ${option.id.toUpperCase()}`}
                        placeholder={`Option ${option.id.toUpperCase()}`}
                        value={option.text}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            options: current.options.map((item, itemIndex) => (itemIndex === index ? { ...item, text: event.target.value } : item)),
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </fieldset>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Correct answer" htmlFor="question-answer">
                <Input
                  id="question-answer"
                  required
                  value={form.correctAnswer}
                  onChange={(event) => setForm((current) => ({ ...current, correctAnswer: event.target.value }))}
                />
              </Field>
              <Field label="Grading" htmlFor="question-grading">
                <Select
                  id="question-grading"
                  value={form.gradingStrategy}
                  onChange={(event) => setForm((current) => ({ ...current, gradingStrategy: event.target.value as GradingStrategy }))}
                >
                  {(Object.keys(gradingLabels) as GradingStrategy[]).map((value) => (
                    <option key={value} value={value}>
                      {gradingLabels[value]}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Difficulty" htmlFor="question-difficulty">
              <Select
                id="question-difficulty"
                value={form.difficultyEstimate}
                onChange={(event) => setForm((current) => ({ ...current, difficultyEstimate: event.target.value }))}
              >
                {["1", "2", "3", "4", "5"].map((value) => (
                  <option key={value} value={value}>
                    {value === "1" ? "1 (easiest)" : value === "5" ? "5 (hardest)" : value}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label="Explanation" htmlFor="question-explanation" optional hint="Shown to learners after they submit.">
            <Textarea
              id="question-explanation"
              rows={2}
              value={form.explanation}
              onChange={(event) => setForm((current) => ({ ...current, explanation: event.target.value }))}
            />
          </Field>

          <CheckboxField
            label="Active"
            description="Only active questions are shown to learners."
            checked={form.isActive}
            onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))}
          />

          {formError && <p className="text-sm text-danger">{formError}</p>}
        </form>
      </Dialog>

      {/* AI generation and review */}
      <Dialog
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        dismissible={!generating}
        size="lg"
        title="Generate questions with AI"
        description={`For ${aiSubject}. Review each question before learners see it.`}
        footer={
          review.length > 0 ? (
            <>
              <Button variant="secondary" onClick={() => setReview([])}>
                Generate more
              </Button>
              <Button onClick={() => setAiOpen(false)}>Done</Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setAiOpen(false)} disabled={generating}>
                Cancel
              </Button>
              <Button type="submit" form="ai-form" icon={<Sparkles />} loading={generating} disabled={aiTypes.length === 0}>
                Generate
              </Button>
            </>
          )
        }
      >
        {review.length > 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {plural(review.length, "question")} waiting for review. Activated questions go live. Discarded ones are deleted.
            </p>
            {review.map((question) => (
              <div key={question._id} className="rounded-md border border-border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{typeLabels[question.questionType] ?? question.questionType}</Badge>
                  <Difficulty value={question.difficultyEstimate} />
                </div>
                <p className="mt-2 text-sm font-medium text-foreground">{question.questionText}</p>
                {question.questionType === "multiple_choice" && question.options?.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {question.options.map((option) => (
                      <li
                        key={option.id}
                        className={cn(
                          "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm",
                          option.isCorrect ? "bg-success-soft text-foreground" : "bg-muted text-muted-foreground"
                        )}
                      >
                        <span className="w-4 text-xs font-semibold uppercase">{option.id}</span>
                        <span className="min-w-0 flex-1">{option.text}</span>
                        {option.isCorrect && (
                          <>
                            <Check className="text-success" />
                            <span className="sr-only">Correct answer</span>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {question.questionType === "fill_in_the_gap" && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Answer: <span className="font-medium text-foreground">{question.correctAnswer}</span> ({gradingLabels[question.gradingStrategy] ?? question.gradingStrategy})
                  </p>
                )}
                {question.explanation && <p className="mt-2 text-sm text-muted-foreground">{question.explanation}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" icon={<Check />} disabled={busyId === question._id} onClick={() => activate(question)}>
                    Activate
                  </Button>
                  <Button size="sm" variant="danger-ghost" icon={<Trash />} disabled={busyId === question._id} onClick={() => remove(question)}>
                    Discard
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <form id="ai-form" onSubmit={generate} className="space-y-5">
            <Field label="Number of questions" htmlFor="ai-count" hint="Between 1 and 20.">
              <div className="w-28">
                <Input id="ai-count" type="number" min={1} max={20} value={aiCount} onChange={(event) => setAiCount(event.target.value)} />
              </div>
            </Field>
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium text-foreground">Question types</legend>
              {typeOptions.map((option) => (
                <CheckboxField
                  key={option.value}
                  label={option.label}
                  checked={aiTypes.includes(option.value)}
                  onChange={(event) =>
                    setAiTypes((current) => (event.target.checked ? [...current, option.value] : current.filter((type) => type !== option.value)))
                  }
                />
              ))}
            </fieldset>
            {aiTypes.length === 0 && <p className="text-sm text-danger">Choose at least one question type.</p>}
            <Alert tone="info">Generated questions start inactive, so learners won&apos;t see them until you activate them.</Alert>
          </form>
        )}
      </Dialog>
    </>
  );
}

function Difficulty({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`Difficulty ${value} of 5`} className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((step) => (
        <span key={step} className={cn("size-1.5 rounded-full", step <= value ? "bg-primary" : "bg-border-strong")} />
      ))}
    </span>
  );
}
'@

Write-ProjectFile "app/admin/levels/[levelId]/questions/page.tsx" @'
"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { QuestionBank } from "@/components/admin/QuestionBank";
import { Card, ErrorState, PageLoader } from "@/components/ui";
import { getLevel, type LearnerLevel } from "@/lib/api/learner-levels";

export default function LevelQuestionsPage() {
  const { levelId } = useParams<{ levelId: string }>();
  const [level, setLevel] = useState<LearnerLevel | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setLevel(await getLevel(levelId));
    } catch {
      setFailed(true);
    }
  }, [levelId]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return (
      <Card>
        <ErrorState
          title="This level didn't load"
          onRetry={() => {
            setFailed(false);
            load();
          }}
        />
      </Card>
    );
  }

  if (!level) return <PageLoader />;

  return (
    <QuestionBank
      ownerId={levelId}
      back={{ href: "/admin/levels", label: "Levels" }}
      title={`${level.name} placement questions`}
      description={level.description}
      aiSubject={`the ${level.name} level`}
      emptyDescription="Placement questions help place new learners at the right level. Add them yourself or generate them with AI."
    />
  );
}
'@

Write-ProjectFile "app/admin/skills/[skillId]/questions/page.tsx" @'
"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { QuestionBank } from "@/components/admin/QuestionBank";
import { Badge, Card, ErrorState, PageLoader } from "@/components/ui";
import { getSkill, type Skill } from "@/lib/api/skills";

export default function SkillQuestionsPage() {
  const { skillId } = useParams<{ skillId: string }>();
  const [skill, setSkill] = useState<Skill | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setSkill(await getSkill(skillId));
    } catch {
      setFailed(true);
    }
  }, [skillId]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return (
      <Card>
        <ErrorState
          title="This skill didn't load"
          onRetry={() => {
            setFailed(false);
            load();
          }}
        />
      </Card>
    );
  }

  if (!skill) return <PageLoader />;

  return (
    <QuestionBank
      ownerId={skillId}
      back={{ href: "/admin/skills", label: "Skills" }}
      title={`${skill.name} pre-test questions`}
      description={skill.description}
      meta={skill.category ? <Badge tone="primary">{skill.category}</Badge> : null}
      aiSubject={`the ${skill.name} skill`}
      emptyDescription="Learners answer these during onboarding to prove they already have this skill and unlock courses that need it."
    />
  );
}
'@

# ----------------------------------------------------------------------
# Cleanup
# ----------------------------------------------------------------------
Write-Host ""
Write-Host "Removing files the redesign no longer uses"
foreach ($old in @("components/GlassCard.tsx", "components/PopConfirm.tsx", "components/landing/BrandLogo.tsx", "components/landing/SectionReveal.tsx")) {
  $oldPath = [System.IO.Path]::Combine($root, $old)
  if (Test-Path -LiteralPath $oldPath) {
    Remove-Item -LiteralPath $oldPath -Force
    Write-Host "  removed $old"
  }
}

Write-Host ""
Write-Host "Removing the unused react-paystack package"
$ErrorActionPreference = "Continue"
& npm uninstall react-paystack
if ($LASTEXITCODE -ne 0) {
  Write-Warning "npm uninstall didn't finish. Run 'npm uninstall react-paystack' yourself. Everything else is in place."
}

Write-Host ""
Write-Host "Redesign complete. Run 'npm run dev' and open http://localhost:3000"

