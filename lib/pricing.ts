import type { LeadStage, MapsPackage } from "./domain";

/** Pure pricing functions for S7 Maps & Moving. All money is integer cents.
 * This is the ONLY place pricing math lives (see AGENTS.md). */

export type CrewSize = 1 | 2 | 3;

export interface MovingRates {
  rate1Cents: number;
  rate2Cents: number;
  rate3Cents: number;
  depositCents: number;
}

/** Domain defaults: 1 mover $50/hr, 2 movers $85/hr, 3 movers $125/hr, $50 booking deposit. */
export const DEFAULT_RATES: MovingRates = {
  rate1Cents: 5000,
  rate2Cents: 8500,
  rate3Cents: 12500,
  depositCents: 5000,
};

export const MAPS_PRICES = {
  fullTotal: 25000,
  fullHalf: 12500,
  basicTotal: 15000,
  careMonthly: 9900,
} as const;

/**
 * Maps Care Pro ($99/mo) — the SINGLE care plan. The old $99 Care /
 * $150 Care Pro split was retired 2026-12-04 at Marquez's order:
 * one plan, one price, everywhere. Exact monthly deliverables, shown
 * to customers before purchase:
 */
export const CARE_DELIVERABLES: string[] = [
  "Listing updates — hours, services, and details kept accurate",
  "Review replies — every new Google review answered",
  "Photo refreshes — new photos added monthly",
  "Monthly Google posts — offers, updates, and announcements",
  "Q&A seeding — common customer questions answered on your listing",
  "Listing protection — wrong edits and competitor changes flagged",
  "Priority changes — your updates jump the queue",
];

export interface MovingQuote {
  hourlyRateCents: number;
  laborCents: number;
  depositCents: number;
  /** Total job estimate (labor). The deposit is part of it, not on top. */
  totalCents: number;
  /** What remains to pay on the day, after the booking deposit. */
  dueDayOfCents: number;
}

export function movingQuote(
  crew: CrewSize,
  hours: number,
  rates: MovingRates = DEFAULT_RATES,
): MovingQuote {
  if (crew !== 1 && crew !== 2 && crew !== 3) {
    throw new RangeError("Crew size must be 1, 2 or 3 movers.");
  }
  if (!Number.isFinite(hours) || hours <= 0) {
    throw new RangeError("Hours must be a positive number.");
  }
  const hourlyRateCents = {
    1: rates.rate1Cents,
    2: rates.rate2Cents,
    3: rates.rate3Cents,
  }[crew];
  const laborCents = Math.round(hourlyRateCents * hours);
  const depositCents = Math.min(rates.depositCents, laborCents);
  return {
    hourlyRateCents,
    laborCents,
    depositCents,
    totalCents: laborCents,
    dueDayOfCents: laborCents - depositCents,
  };
}

/** Junk Removal minimum booking: 2 hours, same as the crew model. */
export const JUNK_MIN_HOURS = 2;

export interface JunkQuote extends MovingQuote {
  /** Hours actually billed (never below the 2-hour minimum). */
  billedHours: number;
}

/**
 * Junk Removal quote: same crew rates and $50 deposit as Moving, with a
 * 2-hour minimum. Disposal/dump fees are NOT in this number — they are
 * confirmed with the customer before work starts.
 */
export function junkQuote(
  crew: CrewSize,
  hours: number,
  rates: MovingRates = DEFAULT_RATES,
): JunkQuote {
  if (!Number.isFinite(hours) || hours <= 0) {
    throw new RangeError("Hours must be a positive number.");
  }
  const billedHours = Math.max(JUNK_MIN_HOURS, hours);
  return { ...movingQuote(crew, billedHours, rates), billedHours };
}

/**
 * Amount still to collect on a Maps package.
 * - Full Setup ($250): $125 deposit half + $125 balance half due until the
 *   listing goes Live; at Live/Care the balance half is settled, so only an
 *   unpaid deposit could remain.
 * - Basic Listing ($150): due in full until Live.
 * - Care Pro plan: monthly subscription — no setup balance.
 * - Moving: priced per job via movingQuote, no package balance.
 * - Delivery: custom quote — no package balance.
 */
export function mapsBalanceDue(
  pkg: MapsPackage,
  stage: LeadStage,
  depositPaid: boolean,
): number {
  // "Live" is when the balance comes DUE ($125 when live / $150 due
  // when live) — it is not settled until the client moves to Care,
  // the pipeline's close-out stage. Before this fix, reaching Live
  // zeroed the balance: no pay link and $0 due with money still owed.
  const settled = stage === "care";
  switch (pkg) {
    case "full": {
      const depositOwed = depositPaid ? 0 : MAPS_PRICES.fullHalf;
      const balanceOwed = settled ? 0 : MAPS_PRICES.fullHalf;
      return depositOwed + balanceOwed;
    }
    case "basic":
      return settled ? 0 : MAPS_PRICES.basicTotal;
    case "care":
    case "moving":
    case "junk":
    case "delivery":
      return 0;
  }
}

/** Flat junk tier starting prices (cents) by loadSize value. */
export const JUNK_TIER_CENTS: Record<string, number> = {
  "single-item": 12500, minimum: 12500,
  quarter: 24900, "single-room": 24900,
  half: 34900, "half-load": 34900,
  "three-quarter": 49900,
  full: 59900,
};

/** Suggested flat quote: tier price, else estimate, else 0 (owner decides). */
export function suggestedQuoteCents(loadSize: string, estimateCents: number): number {
  return JUNK_TIER_CENTS[loadSize] ?? (estimateCents > 0 ? estimateCents : 0);
}

export interface ProfitSplit { profitCents: number; ownerCents: number; reserveCents: number; taxCents: number; }

/** Profit after direct costs, split 70/20/10. Never split gross. */
export function profitSplit(input: { collectedCents: number; disposalFeeCents: number; helperPaidCents: number; otherCostsCents?: number }): ProfitSplit {
  const profitCents = input.collectedCents - input.disposalFeeCents - input.helperPaidCents - (input.otherCostsCents ?? 0);
  const ownerCents = Math.round(profitCents * 0.7);
  const reserveCents = Math.round(profitCents * 0.2);
  return { profitCents, ownerCents, reserveCents, taxCents: profitCents - ownerCents - reserveCents };
}
