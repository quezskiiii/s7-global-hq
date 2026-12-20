import { NextResponse } from "next/server";
import { z } from "zod";
import { isLaborService, parseOrderRef, toBookingStatus } from "@/lib/domain";
import { getLead, updateLead } from "@/lib/leads";
import { verifyQuoteToken } from "@/lib/quote-token";
import { clientKey, rateLimited } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import { createDepositCheckout, stripeConfigured } from "@/lib/stripe";

const bodySchema = z.object({ token: z.string().min(1) });

/**
 * Customer accepts the quote and pays the deposit. With Stripe keys
 * configured this creates a Checkout Session tied to the booking ref;
 * without them it falls back to the shared manual payment link and the
 * owner marks the deposit paid in the dashboard. The deposit is only
 * ever confirmed by the webhook (Stripe) or the owner (manual) — never
 * by this request or by the success redirect.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ ref: string }> },
): Promise<NextResponse> {
  if (rateLimited(clientKey(req, "quote-checkout"), 20)) {
    return NextResponse.json(
      { error: "Too many attempts — wait a few minutes and try again." },
      { status: 429 },
    );
  }
  const { ref } = await params;
  const leadId = parseOrderRef(ref);
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (leadId === null || !parsed.success) {
    return NextResponse.json({ error: "Invalid quote link." }, { status: 400 });
  }
  const lead = await getLead(leadId);
  const tokenOk =
    lead !== null &&
    verifyQuoteToken(parsed.data.token, {
      leadId,
      quoteAmountCents: lead.quoteAmountCents,
      depositAmountCents: lead.depositAmountCents,
    });
  if (!lead || !tokenOk || !isLaborService(lead.service)) {
    return NextResponse.json(
      { error: "This quote link is invalid or has expired." },
      { status: 403 },
    );
  }
  const status = toBookingStatus(lead.bookingStatus);
  if (status === "CANCELLED") {
    return NextResponse.json(
      { error: "This booking was cancelled. Reply to your quote email for help." },
      { status: 400 },
    );
  }
  if (lead.depositPaid) {
    return NextResponse.json(
      { error: "Your deposit is already paid — nothing more is due now." },
      { status: 400 },
    );
  }
  if (lead.quoteSentAt === 0 || lead.quoteAmountCents <= 0) {
    return NextResponse.json(
      { error: "Your quote is not ready yet." },
      { status: 400 },
    );
  }

  // Record acceptance before handing off to payment.
  if (lead.quoteAcceptedAt === 0) {
    await updateLead(leadId, { quoteAcceptedAt: Date.now() });
  }

  if (stripeConfigured()) {
    try {
      const checkout = await createDepositCheckout({
        leadId,
        service: lead.service,
        email: lead.email,
        depositAmountCents: lead.depositAmountCents,
        quoteAmountCents: lead.quoteAmountCents,
        token: parsed.data.token,
        origin: new URL(req.url).origin,
      });
      if (checkout) {
        await updateLead(leadId, {
          paymentProvider: "stripe",
          paymentSessionId: checkout.sessionId,
        });
        return NextResponse.json({ ok: true, mode: "stripe", url: checkout.url });
      }
    } catch {
      // Fall through to manual mode rather than stranding the customer.
    }
  }

  const settings = await getSettings();
  return NextResponse.json({
    ok: true,
    mode: "manual",
    url: settings.payMovingUrl,
    message:
      "Pay the deposit with the payment link, or Cash App / Venmo / cash as arranged with S7. Your booking is confirmed once S7 records your deposit — keep your booking reference.",
  });
}
