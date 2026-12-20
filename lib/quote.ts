import {
  isLaborService,
  toBookingStatus,
  type BookingStatus,
} from "./domain";

/** Pure quote/deposit state logic for junk+moving bookings.
 * Safe to import from client components (no server-only imports). */

export interface QuoteLeadState {
  service: string;
  approved: boolean;
  depositPaid: boolean;
  quoteAmountCents: number;
  quoteSentAt: number;
  depositAmountCents: number;
  bookingStatus: string;
}

/** Balance due on completion once the deposit is credited. Never negative. */
export function quoteBalanceCents(
  quoteAmountCents: number,
  depositAmountCents: number,
): number {
  return Math.max(0, quoteAmountCents - depositAmountCents);
}

/** Parse an owner-typed dollar amount ("349", "349.50", "$1,200") to cents. */
export function parseDollarsToCents(value: string): number | null {
  const cleaned = value.trim().replace(/^\$/, "").replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const cents = Math.round(Number.parseFloat(cleaned) * 100);
  return Number.isFinite(cents) && cents > 0 ? cents : null;
}

export function centsToDollarsInput(cents: number): string {
  return cents > 0 ? (cents / 100).toFixed(2).replace(/\.00$/, "") : "";
}

/** Why a quote cannot be sent yet, or null when it can. */
export function quoteSendBlocker(
  lead: QuoteLeadState,
  quoteAmountCents: number,
  depositAmountCents: number,
): string | null {
  if (!isLaborService(lead.service)) {
    return "Quotes apply to junk removal and moving bookings.";
  }
  if (!lead.approved) {
    return "Approve this order before sending a quote.";
  }
  const status = toBookingStatus(lead.bookingStatus);
  if (status === "CANCELLED") return "This booking is cancelled.";
  if (status === "COMPLETED") return "This booking is already completed.";
  if (lead.depositPaid) {
    return "Deposit already paid — quote is locked. Contact the customer directly about changes.";
  }
  if (!Number.isInteger(quoteAmountCents) || quoteAmountCents <= 0) {
    return "Enter the final all-in quote amount.";
  }
  if (!Number.isInteger(depositAmountCents) || depositAmountCents <= 0) {
    return "Deposit must be more than $0.";
  }
  if (depositAmountCents > quoteAmountCents) {
    return "Deposit cannot be more than the quote total.";
  }
  return null;
}

/** Status after the owner sends (or re-sends) a quote. */
export function statusAfterQuoteSent(lead: QuoteLeadState): BookingStatus {
  const status = toBookingStatus(lead.bookingStatus);
  if (lead.depositPaid) return status === "COMPLETED" ? status : "CONFIRMED";
  return "QUOTED";
}

/** Status after a verified deposit payment (Stripe webhook or manual mark).
 * The deposit confirms the approved job, per the site's deposit copy. */
export function statusAfterDepositPaid(lead: QuoteLeadState): BookingStatus {
  const status = toBookingStatus(lead.bookingStatus);
  return status === "COMPLETED" || status === "CANCELLED"
    ? status
    : "CONFIRMED";
}

/** Status after the owner un-marks a manual deposit. */
export function statusAfterDepositUnmarked(
  lead: QuoteLeadState,
): BookingStatus {
  const status = toBookingStatus(lead.bookingStatus);
  if (status === "COMPLETED" || status === "CANCELLED") return status;
  return lead.quoteSentAt > 0 ? "QUOTED" : "REQUESTED";
}

/** Legacy rows (pre-quote fields) derive a sensible status for display. */
export function effectiveBookingStatus(lead: QuoteLeadState): BookingStatus {
  const stored = toBookingStatus(lead.bookingStatus);
  if (stored !== "REQUESTED") return stored;
  if (lead.depositPaid) return "CONFIRMED";
  if (lead.quoteSentAt > 0) return "QUOTED";
  return "REQUESTED";
}

export function depositStateLabel(lead: QuoteLeadState): string {
  if (lead.depositPaid) return "Deposit paid";
  if (lead.quoteSentAt > 0) return "Deposit pending";
  return "No quote sent yet";
}
