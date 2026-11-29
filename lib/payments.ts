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
  const settled = input.stage === "live" || input.stage === "care";
  if (
    input.service === "moving" ||
    input.service === "junk" ||
    input.pkg === "moving" ||
    input.pkg === "junk"
  ) {
    if (input.depositPaid) return null;
    return link(links.payMovingUrl, "Booking deposit", input.movingDepositCents);
  }
  switch (input.pkg) {
    case "full":
      if (!input.depositPaid) {
        return link(links.payDepositUrl, "Setup deposit", MAPS_PRICES.fullHalf);
      }
      if (!settled) {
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
      if (input.stage === "care") return null;
      return link(links.payCareUrl, "Start Maps Care", MAPS_PRICES.careMonthly);
    case "care-pro":
      // No Care Pro payment link exists yet — never point a Pro customer
      // at the $99 link.
      return null;
  }
}
