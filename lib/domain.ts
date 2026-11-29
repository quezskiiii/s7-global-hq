/** Shared domain constants for S7 Maps & Moving. Pure data — safe to import
 * from client components (no DB or server-only imports here). */

export type LeadStage = "lead" | "claimed" | "in-setup" | "live" | "care";

export type LeadService = "maps-full" | "maps-basic" | "maps-care" | "moving";

export type MapsPackage = "full" | "basic" | "care" | "care-pro" | "moving";

export const STAGES: LeadStage[] = ["lead", "claimed", "in-setup", "live", "care"];

export const STAGE_LABELS: Record<LeadStage, string> = {
  lead: "Lead",
  claimed: "Claimed",
  "in-setup": "In Setup",
  live: "Live",
  care: "Care",
};

export const SERVICE_LABELS: Record<LeadService, string> = {
  "maps-full": "Maps Full Setup",
  "maps-basic": "Maps Basic Listing",
  "maps-care": "Maps Care",
  moving: "Moving (labor only)",
};

export const PACKAGE_LABELS: Record<MapsPackage, string> = {
  full: "Full Setup $250",
  basic: "Basic Listing $150",
  care: "Maps Care $99/mo",
  "care-pro": "Maps Care Pro $150/mo",
  moving: "Moving",
};

export function isStage(value: string): value is LeadStage {
  return (STAGES as string[]).includes(value);
}

const PACKAGES: MapsPackage[] = ["full", "basic", "care", "care-pro", "moving"];

/** Coerce a DB string to a known stage (defaults to "lead"). */
export function toStage(value: string): LeadStage {
  return isStage(value) ? value : "lead";
}

/** Coerce a DB string to a known package (defaults to "full"). */
export function toPackage(value: string): MapsPackage {
  return (PACKAGES as string[]).includes(value)
    ? (value as MapsPackage)
    : "full";
}

export function isService(value: string): value is LeadService {
  return value in SERVICE_LABELS;
}

export function packageForService(service: LeadService): MapsPackage {
  switch (service) {
    case "maps-full":
      return "full";
    case "maps-basic":
      return "basic";
    case "maps-care":
      return "care";
    case "moving":
      return "moving";
  }
}
