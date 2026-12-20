import Stripe from "stripe";
import { orderRef, SERVICE_LABELS, isService } from "./domain";
import { SITE_URL } from "./legal";

/**
 * Stripe Checkout for booking deposits, env-gated: without
 * STRIPE_SECRET_KEY the site stays in manual mode (shared payment link +
 * owner marks paid) and nothing breaks. The secret key is server-only —
 * never import this from a client component, never log the key.
 */

export function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

export function stripeWebhookConfigured(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY?.trim() &&
      process.env.STRIPE_WEBHOOK_SECRET?.trim(),
  );
}

let cached: Stripe | null = null;

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  cached ??= new Stripe(key);
  return cached;
}

export interface DepositCheckoutInput {
  leadId: number;
  service: string;
  email: string;
  depositAmountCents: number;
  quoteAmountCents: number;
  /** Signed quote token, so success/cancel return to the same quote page. */
  token: string;
  /** Origin of the incoming request (falls back to the canonical site). */
  origin?: string;
}

export interface DepositCheckout {
  sessionId: string;
  url: string;
}

/** Create a Checkout Session for exactly the deposit, tied to the booking
 * reference in metadata so the webhook can match it back to the lead. */
export async function createDepositCheckout(
  input: DepositCheckoutInput,
): Promise<DepositCheckout | null> {
  const stripe = getStripe();
  if (!stripe) return null;
  const ref = orderRef(input.leadId);
  const label = isService(input.service)
    ? SERVICE_LABELS[input.service]
    : input.service;
  const origin = input.origin?.startsWith("http") ? input.origin : SITE_URL;
  const quoteUrl = `${origin}/quote/${ref}?token=${encodeURIComponent(input.token)}`;
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: input.email || undefined,
    client_reference_id: ref,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: input.depositAmountCents,
          product_data: {
            name: `S7 booking deposit (${ref})`,
            description: `${label} deposit, credited toward your quote total. Balance due on completion.`,
          },
        },
      },
    ],
    metadata: {
      lead_id: String(input.leadId),
      ref,
      service: input.service,
      quote_amount_cents: String(input.quoteAmountCents),
      deposit_amount_cents: String(input.depositAmountCents),
    },
    payment_intent_data: {
      metadata: { lead_id: String(input.leadId), ref, service: input.service },
    },
    success_url: `${quoteUrl}&payment=success`,
    cancel_url: `${quoteUrl}&payment=cancelled`,
  });
  if (!session.url) return null;
  return { sessionId: session.id, url: session.url };
}

/** Verify a webhook payload signature. Throws on a bad signature. */
export function constructStripeEvent(
  rawBody: string,
  signature: string,
): Stripe.Event {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripe || !secret) {
    throw new Error("Stripe webhook is not configured.");
  }
  return stripe.webhooks.constructEvent(rawBody, signature, secret);
}
