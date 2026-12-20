import { NextResponse } from "next/server";
import { notifyCustomerDepositPaid } from "@/lib/customer-email";
import { getLead, updateLead } from "@/lib/leads";
import { notifyOwnerPayment } from "@/lib/notify";
import { processStripeEvent } from "@/lib/payment-webhook";
import { constructStripeEvent, stripeWebhookConfigured } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Stripe webhook: the only path that auto-confirms a deposit.
 * Signature is verified against STRIPE_WEBHOOK_SECRET using the raw
 * body. Bad signature = 400. Verified events always return 200 (even
 * flagged mismatches) so Stripe does not retry a handled problem.
 */
export async function POST(req: Request): Promise<NextResponse> {
  if (!stripeWebhookConfigured()) {
    return NextResponse.json(
      { error: "Stripe webhook is not configured." },
      { status: 503 },
    );
  }
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header." },
      { status: 400 },
    );
  }
  const rawBody = await req.text();
  let event;
  try {
    event = constructStripeEvent(rawBody, signature);
  } catch {
    return NextResponse.json(
      { error: "Webhook signature verification failed." },
      { status: 400 },
    );
  }
  const result = await processStripeEvent(
    {
      type: event.type,
      data: {
        object: event.data.object as unknown as Record<string, unknown>,
      },
    },
    {
      getLead,
      updateLead,
      notifyCustomerDepositPaid: (lead, depositCents) =>
        lead.email
          ? notifyCustomerDepositPaid(lead, depositCents)
          : Promise.resolve(false),
      notifyOwnerPayment,
    },
  );
  return NextResponse.json({ received: true, outcome: result.outcome });
}
