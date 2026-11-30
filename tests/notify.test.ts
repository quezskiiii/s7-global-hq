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
