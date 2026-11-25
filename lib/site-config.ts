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
