import { describe, expect, it } from "vitest";
import { depositAgingLabel, followUpDue, leadHaystack, leadsToCsv, pipelineStats, scoreboardBySource } from "@/lib/dashboard";
import { profitSplit, suggestedQuoteCents } from "@/lib/pricing";
import { missingCaptureFields } from "@/lib/order-capture";
import type { Lead } from "@/lib/db/schema";

function lead(partial: Partial<Lead>): Lead {
  return {
    id: 7, name: "Test", business: "", phone: "4045550100", email: "t@example.com",
    service: "junk", message: "", stage: "lead", package: "junk", depositPaid: false,
    approved: true, estimateCents: 0, zip: "30331", outOfArea: false, termsAgreedAt: 1,
    termsVersion: "x", quoteAmountCents: 34900, quoteSentAt: Date.now() - 3 * 86400000,
    quoteAcceptedAt: 0, depositAmountCents: 5000, depositPaidAt: 0, paymentProvider: "",
    paymentSessionId: "", paymentIntentId: "", paymentMethodNote: "", paymentFlag: "",
    bookingStatus: "QUOTED", pickupAddress: "1 Main St", scheduledDate: "2027-01-02",
    timeWindow: "8-10am", items: "sofa", heavyItems: "", loadSize: "half-load",
    stairsAccess: "", parkingGate: "", referralSource: "facebook", bestContact: "",
    onSitePerson: "", onSitePhone: "", hazardousItems: "", donateVsTrash: "", pets: "",
    backupDate: "", disposalSite: "", disposalFeeCents: 0, truckHelper: "",
    beforePhotosNote: "", afterPhotosNote: "", reviewAskSentAt: 0, invoiceSentAt: 0,
    actualCollectedCents: 0, profitSplitNote: "", helperPaidCents: 0, helperHours: "",
    followUpDate: "", archivedAt: 0, archiveReason: "", createdAt: Date.now(),
    ...partial,
  };
}

describe("dashboard helpers", () => {
  it("suggested quote from tier, profit split 70/20/10 after costs", () => {
    expect(suggestedQuoteCents("half-load", 0)).toBe(34900);
    expect(suggestedQuoteCents("full", 0)).toBe(59900);
    expect(suggestedQuoteCents("not-sure", 20000)).toBe(20000);
    const s = profitSplit({ collectedCents: 40000, disposalFeeCents: 5000, helperPaidCents: 5000 });
    expect(s).toEqual({ profitCents: 30000, ownerCents: 21000, reserveCents: 6000, taxCents: 3000 });
  });
  it("aging, follow-up, search, csv, scoreboard, pipeline", () => {
    const l = lead({});
    expect(depositAgingLabel(l)).toContain("3d ago");
    expect(followUpDue(l, "2027-01-01")).toBe(true);
    expect(leadHaystack(l)).toContain("s7-0007");
    expect(leadHaystack(l)).toContain("30331");
    expect(leadsToCsv([l])).toContain("S7-0007");
    expect(scoreboardBySource([l])[0]).toMatchObject({ source: "facebook", leads: 1, quoted: 1 });
    expect(pipelineStats([l]).depositsPendingCents).toBe(5000);
    expect(missingCaptureFields(l, ["customer"])).toContain("Disposal site");
  });
});
