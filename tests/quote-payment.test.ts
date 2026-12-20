import { afterEach, describe, expect, it, vi } from "vitest";
import Stripe from "stripe";
import { parseOrderRef } from "@/lib/domain";
import {
  effectiveBookingStatus,
  parseDollarsToCents,
  quoteBalanceCents,
  quoteSendBlocker,
  statusAfterDepositPaid,
  statusAfterDepositUnmarked,
  statusAfterQuoteSent,
  type QuoteLeadState,
} from "@/lib/quote";
import { issueQuoteToken, verifyQuoteToken } from "@/lib/quote-token";
import {
  processStripeEvent,
  type PaymentLead,
  type PaymentWebhookDeps,
  type StripeEventLike,
} from "@/lib/payment-webhook";
import { buildQuoteReadyEmail } from "@/lib/customer-email";
import { stripeConfigured } from "@/lib/stripe";

const leadState: QuoteLeadState = {
  service: "junk",
  approved: true,
  depositPaid: false,
  quoteAmountCents: 34900,
  quoteSentAt: 1000,
  depositAmountCents: 5000,
  bookingStatus: "QUOTED",
};

describe("quote token", () => {
  const subject = { leadId: 7, quoteAmountCents: 34900, depositAmountCents: 5000 };
  it("verifies for the exact lead and amounts", () => {
    const token = issueQuoteToken(subject, 1_000_000);
    expect(verifyQuoteToken(token, subject, 1_000_001)).toBe(true);
  });
  it("rejects another lead, a changed quote, and garbage", () => {
    const token = issueQuoteToken(subject, 1_000_000);
    expect(verifyQuoteToken(token, { ...subject, leadId: 8 }, 1_000_001)).toBe(false);
    expect(
      verifyQuoteToken(token, { ...subject, quoteAmountCents: 39900 }, 1_000_001),
    ).toBe(false);
    expect(verifyQuoteToken("S7-0007", subject)).toBe(false);
    expect(verifyQuoteToken("", subject)).toBe(false);
    expect(verifyQuoteToken(null, subject)).toBe(false);
  });
  it("expires after 14 days", () => {
    const token = issueQuoteToken(subject, 1_000_000);
    const later = 1_000_000 + 15 * 24 * 60 * 60 * 1000;
    expect(verifyQuoteToken(token, subject, later)).toBe(false);
  });
});

describe("quote state transitions", () => {
  it("parses refs and dollar inputs", () => {
    expect(parseOrderRef("S7-0007")).toBe(7);
    expect(parseOrderRef("s7-123")).toBe(123);
    expect(parseOrderRef("7")).toBeNull();
    expect(parseOrderRef("S7-")).toBeNull();
    expect(parseDollarsToCents("349")).toBe(34900);
    expect(parseDollarsToCents("$1,200.50")).toBe(120050);
    expect(parseDollarsToCents("abc")).toBeNull();
    expect(parseDollarsToCents("0")).toBeNull();
    expect(quoteBalanceCents(34900, 5000)).toBe(29900);
  });
  it("blocks quotes before approval, after payment, and bad amounts", () => {
    expect(quoteSendBlocker(leadState, 34900, 5000)).toBeNull();
    expect(
      quoteSendBlocker({ ...leadState, approved: false }, 34900, 5000),
    ).toContain("Approve");
    expect(
      quoteSendBlocker({ ...leadState, depositPaid: true }, 34900, 5000),
    ).toContain("already paid");
    expect(quoteSendBlocker(leadState, 4000, 5000)).toContain("more than");
    expect(
      quoteSendBlocker({ ...leadState, service: "maps-full" }, 34900, 5000),
    ).toContain("junk removal and moving");
  });
  it("moves REQUESTED -> QUOTED -> CONFIRMED and back on un-mark", () => {
    expect(statusAfterQuoteSent({ ...leadState, bookingStatus: "REQUESTED" })).toBe("QUOTED");
    expect(statusAfterDepositPaid(leadState)).toBe("CONFIRMED");
    expect(statusAfterDepositUnmarked(leadState)).toBe("QUOTED");
    expect(
      statusAfterDepositUnmarked({ ...leadState, quoteSentAt: 0 }),
    ).toBe("REQUESTED");
    expect(
      effectiveBookingStatus({ ...leadState, bookingStatus: "REQUESTED", depositPaid: true }),
    ).toBe("CONFIRMED");
  });
});

function paymentLead(partial: Partial<PaymentLead> = {}): PaymentLead {
  return {
    id: 7,
    name: "Jane Doe",
    email: "jane@example.com",
    service: "junk",
    approved: true,
    depositPaid: false,
    quoteAmountCents: 34900,
    quoteSentAt: 1000,
    depositAmountCents: 5000,
    paymentSessionId: "",
    bookingStatus: "QUOTED",
    ...partial,
  };
}

function harness(lead: PaymentLead | null) {
  const updates: Array<Record<string, unknown>> = [];
  const customerEmails: number[] = [];
  const ownerAlerts: string[] = [];
  const deps: PaymentWebhookDeps = {
    getLead: async () => lead,
    updateLead: async (_id, patch) => {
      updates.push({ ...patch });
      if (lead) Object.assign(lead, patch);
    },
    notifyCustomerDepositPaid: async (_lead, cents) => {
      customerEmails.push(cents);
      return true;
    },
    notifyOwnerPayment: async (input) => {
      ownerAlerts.push(input.headline);
      return true;
    },
    now: () => 555_000,
  };
  return { deps, updates, customerEmails, ownerAlerts };
}

function paidEvent(partial: Record<string, unknown> = {}): StripeEventLike {
  return {
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_test_123",
        payment_status: "paid",
        amount_total: 5000,
        currency: "usd",
        payment_intent: "pi_test_123",
        client_reference_id: "S7-0007",
        metadata: { lead_id: "7", ref: "S7-0007", service: "junk" },
        ...partial,
      },
    },
  };
}

describe("stripe webhook processing", () => {
  it("confirms the booking tied to the ref and emails both sides", async () => {
    const lead = paymentLead();
    const h = harness(lead);
    const result = await processStripeEvent(paidEvent(), h.deps);
    expect(result.outcome).toBe("confirmed");
    expect(lead.depositPaid).toBe(true);
    expect(lead.bookingStatus).toBe("CONFIRMED");
    expect(h.updates[0]).toMatchObject({
      paymentProvider: "stripe",
      paymentSessionId: "cs_test_123",
      paymentIntentId: "pi_test_123",
      depositPaidAt: 555_000,
    });
    expect(h.customerEmails).toEqual([5000]);
    expect(h.ownerAlerts[0]).toContain("confirmed");
  });

  it("is idempotent on re-delivery of the same session", async () => {
    const lead = paymentLead({
      depositPaid: true,
      paymentSessionId: "cs_test_123",
      bookingStatus: "CONFIRMED",
    });
    const h = harness(lead);
    const result = await processStripeEvent(paidEvent(), h.deps);
    expect(result.outcome).toBe("duplicate");
    expect(h.updates).toHaveLength(0);
    expect(h.customerEmails).toHaveLength(0);
  });

  it("flags amount mismatch and does not confirm", async () => {
    const lead = paymentLead();
    const h = harness(lead);
    const result = await processStripeEvent(
      paidEvent({ amount_total: 4900 }),
      h.deps,
    );
    expect(result.outcome).toBe("flagged");
    expect(lead.depositPaid).toBe(false);
    expect(lead.bookingStatus).toBe("QUOTED");
    expect(String(h.updates[0]?.paymentFlag)).toContain("NOT auto-confirmed");
    expect(h.customerEmails).toHaveLength(0);
    expect(h.ownerAlerts[0]).toContain("NOT auto-confirmed");
  });

  it("flags a second, different payment after the deposit is paid", async () => {
    const lead = paymentLead({
      depositPaid: true,
      paymentSessionId: "cs_test_first",
      bookingStatus: "CONFIRMED",
    });
    const h = harness(lead);
    const result = await processStripeEvent(
      paidEvent({ id: "cs_test_second" }),
      h.deps,
    );
    expect(result.outcome).toBe("flagged");
    expect(String(h.updates[0]?.paymentFlag)).toContain("duplicate");
  });

  it("waits on unpaid sessions and ignores unknown events/leads", async () => {
    const h = harness(paymentLead());
    expect(
      (await processStripeEvent(paidEvent({ payment_status: "unpaid" }), h.deps))
        .outcome,
    ).toBe("pending");
    expect(
      (
        await processStripeEvent(
          { type: "invoice.paid", data: { object: {} } },
          h.deps,
        )
      ).outcome,
    ).toBe("ignored");
    const noLead = harness(null);
    expect((await processStripeEvent(paidEvent(), noLead.deps)).outcome).toBe(
      "ignored",
    );
  });

  it("flags async payment failure without confirming", async () => {
    const lead = paymentLead();
    const h = harness(lead);
    const result = await processStripeEvent(
      { ...paidEvent(), type: "checkout.session.async_payment_failed" },
      h.deps,
    );
    expect(result.outcome).toBe("flagged");
    expect(lead.depositPaid).toBe(false);
    expect(h.ownerAlerts[0]).toContain("failed");
  });
});

describe("webhook signature verification", () => {
  afterEach(() => {
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_WEBHOOK_SECRET;
    vi.resetModules();
  });

  it("accepts a correctly signed payload and rejects a bad signature", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_dummy_for_signature_test";
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test_dummy";
    const { constructStripeEvent } = await import("@/lib/stripe");
    const payload = JSON.stringify({
      id: "evt_test",
      type: "checkout.session.completed",
      data: { object: { id: "cs_test_123" } },
    });
    const header = Stripe.webhooks.generateTestHeaderString({
      payload,
      secret: "whsec_test_dummy",
    });
    expect(constructStripeEvent(payload, header).type).toBe(
      "checkout.session.completed",
    );
    expect(() => constructStripeEvent(payload, "t=1,v1=bad")).toThrow();
    expect(() => constructStripeEvent(`${payload} `, header)).toThrow();
  });

  it("manual mode when no Stripe key is configured", () => {
    delete process.env.STRIPE_SECRET_KEY;
    expect(stripeConfigured()).toBe(false);
  });
});

describe("quote-ready email", () => {
  it("shows quote, deposit, balance, and the personal link", () => {
    const { subject, text } = buildQuoteReadyEmail({
      id: 7,
      name: "Jane",
      email: "jane@example.com",
      service: "junk",
      quoteAmountCents: 34900,
      depositAmountCents: 5000,
      quoteUrl: "https://s7-maps-moving.vercel.app/quote/S7-0007?token=abc",
    });
    expect(subject).toContain("S7-0007");
    expect(subject).toContain("$349");
    expect(text).toContain("disposal confirmed");
    expect(text).toContain("$50 deposit");
    expect(text).toContain("$299");
    expect(text).toContain("/quote/S7-0007?token=abc");
    expect(text.toLowerCase()).not.toContain("insured");
  });
});
