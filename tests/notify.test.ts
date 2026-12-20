import { describe, expect, it } from "vitest";
import { buildLeadEmail, notifyNewLead } from "@/lib/notify";

const lead = {
  id: 7,
  name: "Jane Doe",
  business: "Jane's Deli",
  phone: "(404) 555-0110",
  email: "jane@example.com",
  service: "junk",
  message: "Pickup date: 2026-12-01\nCrew: 2 people, ~2 hrs",
  estimateCents: 17000,
};

describe("buildLeadEmail", () => {
  it("names the service, customer, and estimate", () => {
    const { subject, text } = buildLeadEmail(lead);
    expect(subject).toContain("#7");
    expect(subject).toContain("Junk Removal");
    expect(subject).toContain("Jane Doe");
    expect(text).toContain("Jane's Deli");
    expect(text).toContain("(404) 555-0110");
    expect(text).toContain("$170");
    expect(text).toContain("Pickup date: 2026-12-01");
    expect(text).toContain("/dashboard");
  });
  it("omits the estimate line for $0 requests", () => {
    const { text } = buildLeadEmail({ ...lead, estimateCents: 0 });
    expect(text).not.toContain("Estimate:");
  });
});

describe("notifyNewLead", () => {
  it("skips silently when no API key is configured", async () => {
    delete process.env.RESEND_API_KEY;
    await expect(notifyNewLead(lead)).resolves.toBe(false);
  });
});

import { afterEach, vi } from "vitest";
import {
  buildApprovalEmail,
  buildCustomerConfirmationEmail,
  buildDepositPaidEmail,
  notifyCustomerRequestReceived,
} from "@/lib/customer-email";
import { emailFrom } from "@/lib/email";

describe("customer confirmation email", () => {
  const input = {
    id: 7,
    name: "Jane Doe",
    email: "jane@example.com",
    service: "junk",
    date: "2026-12-27",
    zip: "30331",
    photoCount: 3,
  };
  it("has ref, service, date, ZIP, photos, and approval-first next steps", () => {
    const { subject, text } = buildCustomerConfirmationEmail(input);
    expect(subject).toContain("S7-0007");
    expect(subject).toContain("awaiting owner review");
    expect(text).toContain("Junk Removal");
    expect(text).toContain("2026-12-27");
    expect(text).toContain("30331");
    expect(text).toContain("3 photo(s)");
    expect(text).toContain("not yet a confirmed appointment");
    expect(text).toContain("Only after you accept the quote is the $50 deposit due");
    expect(text).toContain("credited toward your total");
    expect(text).toContain("/terms");
    expect(text).toContain("/cancellation");
    expect(text).toContain("/waiver");
    expect(text.toLowerCase()).not.toContain("licensed");
    expect(text.toLowerCase()).not.toContain("insured");
    expect(text).not.toContain("24/7");
  });
  it("flags out-of-area ZIPs", () => {
    const { text } = buildCustomerConfirmationEmail({
      ...input,
      zip: "30303",
      outOfArea: true,
    });
    expect(text).toContain("outside our core South Atlanta area");
  });
});

describe("approval and deposit emails", () => {
  const lead = { id: 9, name: "Sam", email: "sam@example.com", service: "junk" };
  it("approval email invents no quote amount", () => {
    const { subject, text } = buildApprovalEmail(lead);
    expect(subject).toContain("S7-0009");
    expect(text).toContain("final all-in quote");
    expect(text).toContain("No deposit is due until you accept");
    expect(text).not.toMatch(/\$\d{3}/);
  });
  it("deposit email confirms credit to total", () => {
    const { text } = buildDepositPaidEmail(lead, 5000);
    expect(text).toContain("$50");
    expect(text).toContain("credited toward your total");
  });
});

describe("customer send path", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.RESEND_API_KEY;
    delete process.env.EMAIL_FROM;
    delete process.env.OWNER_EMAIL;
  });
  const input = {
    id: 7,
    name: "Jane Doe",
    email: "jane@example.com",
    service: "junk",
    date: "2026-12-27",
    zip: "30331",
    photoCount: 0,
  };
  it("skips silently without an API key", async () => {
    delete process.env.RESEND_API_KEY;
    await expect(notifyCustomerRequestReceived(input)).resolves.toBe(false);
  });
  it("posts to Resend with EMAIL_FROM and reply-to owner", async () => {
    process.env.RESEND_API_KEY = "test-key";
    process.env.EMAIL_FROM = "bookings@example.com";
    process.env.OWNER_EMAIL = "owner@example.com";
    const fetchMock = vi.fn(async () => ({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(notifyCustomerRequestReceived(input)).resolves.toBe(true);
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const body = JSON.parse(String(init.body)) as Record<string, unknown>;
    expect(body.from).toBe("S7 Maps & Moving <bookings@example.com>");
    expect(body.to).toEqual(["jane@example.com"]);
    expect(body.reply_to).toBe("owner@example.com");
  });
  it("returns false (never throws) when Resend fails", async () => {
    process.env.RESEND_API_KEY = "test-key";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      }),
    );
    await expect(notifyCustomerRequestReceived(input)).resolves.toBe(false);
  });
  it("emailFrom falls back to the onboarding sender", () => {
    delete process.env.EMAIL_FROM;
    expect(emailFrom()).toContain("onboarding@resend.dev");
  });
});
