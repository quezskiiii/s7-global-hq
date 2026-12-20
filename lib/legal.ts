/** Legal page constants. Bump TERMS_VERSION whenever /terms or /waiver
 * wording changes — the version a customer agreed to is stored on the
 * lead (leads.terms_version) with the agreement timestamp. */

export const TERMS_VERSION = "2026-12-20";
export const LEGAL_LAST_UPDATED = "December 20, 2026";
export const SITE_URL = "https://s7-maps-moving.vercel.app";

export const LEGAL_LINKS = [
  { label: "Terms of Service", href: "/terms" },
  { label: "Cancellation & Rescheduling", href: "/cancellation" },
  { label: "Removal Authorization (Waiver)", href: "/waiver" },
  { label: "Privacy Policy", href: "/privacy" },
] as const;

/** Checkbox copy shown on the booking form before submit. */
export const AGREEMENT_LABEL =
  "I agree to the Terms of Service and the Removal Authorization (Waiver). I confirm I own the items to be removed/moved, or I have documented authority from the owner/property manager to have them removed, and that no prohibited or hazardous materials are included unless I disclosed them in this request.";
