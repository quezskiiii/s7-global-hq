/** Shared domain constants for S7 Maps & Moving. Pure data — safe to import
 * from client components (no DB or server-only imports here). */

export type LeadStage = "lead" | "claimed" | "in-setup" | "live" | "care";

export type LeadService = "maps-full" | "maps-basic" | "maps-care" | "moving" | "junk" | "delivery";

export type MapsPackage = "full" | "basic" | "care" | "moving" | "junk" | "delivery";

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
  "maps-care": "Maps Care Pro",
  moving: "Moving (labor only)",
  junk: "Junk Removal",
  delivery: "Delivery — Metro Atlanta",
};

export const PACKAGE_LABELS: Record<MapsPackage, string> = {
  full: "Full Setup $250",
  basic: "Basic Listing $150",
  care: "Maps Care Pro $99/mo",
  moving: "Moving",
  junk: "Junk Removal",
  delivery: "Delivery (custom quote)",
};

export function isStage(value: string): value is LeadStage {
  return (STAGES as string[]).includes(value);
}

const PACKAGES: MapsPackage[] = ["full", "basic", "care", "moving", "junk", "delivery"];

/** Coerce a DB string to a known stage (defaults to "lead"). */
export function toStage(value: string): LeadStage {
  return isStage(value) ? value : "lead";
}

/** Coerce a DB string to a known package (defaults to "full").
 * Legacy "care-pro" rows (the retired $150/mo tier) coerce to "care" —
 * Care Pro is the single $99/mo plan since 2026-12-04. */
export function toPackage(value: string): MapsPackage {
  if (value === "care-pro") return "care";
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
    case "junk":
      return "junk";
    case "delivery":
      return "delivery";
  }
}

/** Public order reference, e.g. lead 7 -> "S7-0007". */
export function orderRef(id: number): string {
  return `S7-${String(id).padStart(4, "0")}`;
}

/** Parse a public reference back to a lead id ("S7-0007" -> 7, else null).
 * The ref alone never authorizes anything — quote links also need a token. */
export function parseOrderRef(ref: string): number | null {
  const match = /^S7-(\d{1,10})$/i.exec(ref.trim());
  if (!match?.[1]) return null;
  const id = Number.parseInt(match[1], 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** Junk/moving booking lifecycle, stored on leads.booking_status.
 * The Maps pipeline keeps using LeadStage; this runs alongside it. */
export type BookingStatus =
  | "REQUESTED"
  | "QUOTED"
  | "DEPOSIT_PAID"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED";

export const BOOKING_STATUSES: BookingStatus[] = [
  "REQUESTED",
  "QUOTED",
  "DEPOSIT_PAID",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
];

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  REQUESTED: "Requested",
  QUOTED: "Quoted — deposit pending",
  DEPOSIT_PAID: "Deposit paid",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export function isBookingStatus(value: string): value is BookingStatus {
  return (BOOKING_STATUSES as string[]).includes(value);
}

export function toBookingStatus(value: string): BookingStatus {
  return isBookingStatus(value) ? value : "REQUESTED";
}

export function isLaborService(service: string): boolean {
  return service === "junk" || service === "moving";
}

/**
 * Approval gate: an order may not advance past the "lead" stage until the
 * owner (or a team member) approves it from the dashboard. Moving an order
 * back to "lead" is always allowed.
 */
export function canAdvance(input: {
  approved: boolean;
  from: LeadStage;
  to: LeadStage;
}): boolean {
  if (input.to === input.from) return true;
  if (input.to === "lead") return true;
  return input.approved;
}

export interface CustomerStatus {
  label: string;
  /** Progress-bar fill, 0-100. */
  pct: number;
}

/**
 * Today's date (YYYY-MM-DD) in the business timezone, America/New_York.
 * en-CA formats as YYYY-MM-DD, so string comparison is chronological.
 */
export function todayEastern(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * A booking date is bookable when it is a real YYYY-MM-DD date and is not
 * before today (business timezone). Past dates are rejected so a pickup
 * can never be scheduled in the past.
 */
export function isBookableDate(date: string, today: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  if (parsed.toISOString().slice(0, 10) !== date) return false;
  if (date < today) return false;
  // S7 books Monday-Saturday; Sundays are unavailable.
  return parsed.getUTCDay() !== 0;
}

/**
 * What a customer sees about their order: plain words + a status bar.
 * Driven by the real pipeline stage and the approval flag — never by a
 * timer or a guess.
 */
export function customerStatus(input: {
  stage: LeadStage;
  approved: boolean;
  service: string;
}): CustomerStatus {
  const labor =
    input.service === "moving" ||
    input.service === "junk" ||
    input.service === "delivery";
  switch (input.stage) {
    case "lead":
      return input.approved
        ? { label: "Approved — in the owner's queue", pct: 35 }
        : { label: "Received — awaiting owner approval", pct: 15 };
    case "claimed":
      return { label: "Approved — being prepared", pct: 45 };
    case "in-setup":
      return labor
        ? { label: "Crew being scheduled", pct: 65 }
        : { label: "In progress — setup underway", pct: 65 };
    case "live":
      return labor
        ? { label: "Completed", pct: 100 }
        : { label: "Live — your listing is up", pct: 100 };
    case "care":
      return { label: "Active — Maps Care Pro", pct: 100 };
  }
}
