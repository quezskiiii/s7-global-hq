import { orderRef, parseOrderRef } from "./domain";
import type { LeadPatch } from "./leads";
import { statusAfterDepositPaid } from "./quote";

/**
 * Stripe webhook processing, separated from signature verification and
 * the database so it can be unit-tested with mocked events. The route
 * (app/api/webhooks/stripe) verifies the signature, then calls this.
 *
 * Rules: a payment confirms a booking ONLY when the session metadata
 * ref matches the lead and the amount paid equals the deposit owed.
 * Anything else is flagged on the lead for the owner — never silently
 * confirmed. Re-delivered events are idempotent.
 */

export interface StripeSessionLike {
  id?: unknown;
  payment_status?: unknown;
  amount_total?: unknown;
  currency?: unknown;
  payment_intent?: unknown;
  client_reference_id?: unknown;
  metadata?: Record<string, unknown> | null;
}

export interface StripeEventLike {
  type: string;
  data: { object: StripeSessionLike };
}

export interface PaymentLead {
  id: number;
  name: string;
  email: string;
  service: string;
  approved: boolean;
  depositPaid: boolean;
  quoteAmountCents: number;
  quoteSentAt: number;
  depositAmountCents: number;
  paymentSessionId: string;
  bookingStatus: string;
}

export interface PaymentWebhookDeps {
  getLead(id: number): Promise<PaymentLead | null>;
  updateLead(id: number, patch: LeadPatch): Promise<void>;
  notifyCustomerDepositPaid(
    lead: PaymentLead,
    depositCents: number,
  ): Promise<boolean>;
  notifyOwnerPayment(input: {
    id: number;
    name: string;
    service: string;
    headline: string;
    amountCents?: number;
    detail?: string;
  }): Promise<boolean>;
  now?: () => number;
}

export type PaymentOutcome =
  | "confirmed"
  | "duplicate"
  | "flagged"
  | "pending"
  | "ignored";

export interface PaymentResult {
  outcome: PaymentOutcome;
  detail: string;
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function sessionLeadId(session: StripeSessionLike): number | null {
  const metaId = Number(str(session.metadata?.lead_id));
  if (Number.isInteger(metaId) && metaId > 0) return metaId;
  return parseOrderRef(str(session.client_reference_id));
}

const PAID_EVENTS = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
]);

export async function processStripeEvent(
  event: StripeEventLike,
  deps: PaymentWebhookDeps,
): Promise<PaymentResult> {
  const session = event.data.object;
  const sessionId = str(session.id);

  if (event.type === "checkout.session.async_payment_failed") {
    const leadId = sessionLeadId(session);
    const lead = leadId ? await deps.getLead(leadId) : null;
    if (!lead) return { outcome: "ignored", detail: "No matching lead." };
    const flag = `Stripe payment failed for session ${sessionId} — deposit not paid.`;
    await deps.updateLead(lead.id, { paymentFlag: flag });
    await deps.notifyOwnerPayment({
      id: lead.id,
      name: lead.name,
      service: lead.service,
      headline: "Stripe deposit payment failed — not confirmed",
      detail: flag,
    });
    return { outcome: "flagged", detail: flag };
  }

  if (!PAID_EVENTS.has(event.type)) {
    return { outcome: "ignored", detail: `Unhandled event ${event.type}.` };
  }

  // Delayed payment methods complete the session before money moves;
  // wait for async_payment_succeeded instead of confirming early.
  if (str(session.payment_status) !== "paid") {
    return { outcome: "pending", detail: "Session not paid yet." };
  }

  const leadId = sessionLeadId(session);
  const lead = leadId ? await deps.getLead(leadId) : null;
  if (!lead) return { outcome: "ignored", detail: "No matching lead." };

  const ref = orderRef(lead.id);
  const metaRef = str(session.metadata?.ref);
  const amount = typeof session.amount_total === "number"
    ? session.amount_total
    : -1;
  const currency = str(session.currency).toLowerCase();

  // Idempotent re-delivery of the exact session that already paid.
  if (lead.depositPaid && lead.paymentSessionId === sessionId && sessionId) {
    return { outcome: "duplicate", detail: `${ref} already confirmed.` };
  }

  const problems: string[] = [];
  if (metaRef && metaRef !== ref) {
    problems.push(`metadata ref ${metaRef} does not match ${ref}`);
  }
  if (amount !== lead.depositAmountCents) {
    problems.push(
      `paid ${amount} cents, deposit owed is ${lead.depositAmountCents} cents`,
    );
  }
  if (currency && currency !== "usd") {
    problems.push(`currency ${currency} is not usd`);
  }
  if (lead.depositPaid) {
    problems.push("deposit was already marked paid (possible duplicate payment)");
  }

  if (problems.length > 0) {
    const flag = `Stripe payment needs review (${sessionId}): ${problems.join("; ")}. Booking NOT auto-confirmed.`;
    await deps.updateLead(lead.id, { paymentFlag: flag });
    await deps.notifyOwnerPayment({
      id: lead.id,
      name: lead.name,
      service: lead.service,
      headline: "Stripe payment mismatch — NOT auto-confirmed",
      amountCents: amount >= 0 ? amount : undefined,
      detail: flag,
    });
    return { outcome: "flagged", detail: flag };
  }

  const now = deps.now ? deps.now() : Date.now();
  await deps.updateLead(lead.id, {
    depositPaid: true,
    depositPaidAt: now,
    paymentProvider: "stripe",
    paymentSessionId: sessionId,
    paymentIntentId: str(session.payment_intent),
    paymentMethodNote: "Stripe Checkout",
    paymentFlag: "",
    bookingStatus: statusAfterDepositPaid(lead),
  });
  await deps.notifyCustomerDepositPaid(lead, lead.depositAmountCents);
  await deps.notifyOwnerPayment({
    id: lead.id,
    name: lead.name,
    service: lead.service,
    headline: "Deposit paid via Stripe — booking confirmed",
    amountCents: amount,
  });
  return { outcome: "confirmed", detail: `${ref} deposit confirmed.` };
}
