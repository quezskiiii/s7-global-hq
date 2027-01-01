import { describe, expect, it } from "vitest";
import { disposalForZip, dueActions, invoiceText, jobIcs, templateFor } from "@/lib/automation";
import type { Lead } from "@/lib/db/schema";
const lead = { id: 7, name: "Test Person", service: "junk", zip: "30331", pickupAddress: "1 Main", items: "sofa", message: "", scheduledDate: "2027-01-02", timeWindow: "8-10am", quoteAmountCents: 40000, depositAmountCents: 5000, depositPaid: false, quoteSentAt: Date.now() - 3 * 86400000, archivedAt: 0, bookingStatus: "QUOTED", reviewAskSentAt: 0, actualCollectedCents: 0, disposalSite: "" } as unknown as Lead;
describe("automation", () => {
  it("templates + due queue", () => {
    expect(templateFor("auto-reply", lead)).toContain("S7-0007");
    expect(dueActions(lead, "2027-01-01").map((d) => d.kind)).toContain("day2");
  });
  it("disposal, invoice, ics", () => {
    expect(disposalForZip("30331")).toContain("Welcome All");
    expect(invoiceText(lead)).toContain("Balance due: $400");
    expect(jobIcs(lead)).toContain("DTSTART:20270102T080000");
  });
});
