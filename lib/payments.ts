import type { LeadStage, MapsPackage } from "./domain";
import { MAPS_PRICES } from "./pricing";
import type { PaymentLinks } from "./settings";

/** Which payment link collects the next dollar owed on a lead, if any.
 * Pure logic — safe to import from client components. Amounts mirror
 * mapsBalanceDue in lib/pricing.ts: deposit first, then the balance. */

export interface Collection {
  /** Short action label, e.g. "Setup deposit". */
  label: string;
  amountCents: number;
  url: string;
}

export interface CollectionInput {
  service: string;
  pkg: MapsPackage;
  stage: LeadStage;
  depositPaid: boolean;
  /** Owner approval gate for moving/junk deposits. */
  approved?: boolean;
  /** Moving booking deposit from settings (rates.depositCents). */
  movingDepositCents: number;
}

function link(url: string, label: string, amountCents: number): Collection | null {
  return url.trim() === "" ? null : { label, amountCents, url };
}

export function collectionFor(
  input: CollectionInput,
  links: PaymentLinks,
): Collection | null {
  // Delivery is custom-quote: nothing is collected online until the
  // customer approves their quote.
  if (
    input.service === "delivery" ||
    input.pkg === "delivery"
  ) {
    return null;
  }
  if (
    input.service === "moving" ||
    input.service === "junk" ||
    input.pkg === "moving" ||
    input.pkg === "junk"
  ) {
    // No deposit is collected before the owner approves the quote.
    if (!input.approved || input.depositPaid) return null;
    return link(links.payMovingUrl, "Booking deposit", input.movingDepositCents);
  }
  switch (input.pkg) {
    case "full":
      if (!input.depositPaid) {
        return link(links.payDepositUrl, "Setup deposit", MAPS_PRICES.fullHalf);
      }
      // The $125 balance is due when the listing goes live, so the
      // link stays available at Live; it closes only at Care.
      if (input.stage !== "care") {
        return link(links.payBalanceUrl, "Setup balance", MAPS_PRICES.fullHalf);
      }
      return null;
    case "basic":
      // $150 is due when the listing goes live: offer the link while the
      // setup is in progress and at Live — not at raw Lead stage, and not
      // once the client has moved on to Care.
      if (input.stage !== "in-setup" && input.stage !== "live") return null;
      return link(links.payBasicUrl, "Basic Listing (due when live)", MAPS_PRICES.basicTotal);
    case "care":
      // Maps Care Pro — the single care plan at $99/mo (the old $150/mo
      // tier was retired 2026-12-04). The $99 link IS the Care Pro link.
      if (input.stage === "care") return null;
      return link(links.payCareUrl, "Start Maps Care Pro", MAPS_PRICES.careMonthly);
  }
}
