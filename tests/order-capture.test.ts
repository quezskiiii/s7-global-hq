import { describe, expect, it } from "vitest";
import {
  DONATE_OPTIONS,
  LOAD_SIZES,
  REFERRAL_SOURCES,
  TIME_WINDOWS,
  orderCaptureCount,
} from "@/lib/order-capture";
import type { Lead } from "@/lib/db/schema";

function lead(patch: Partial<Lead> = {}): Lead {
  return {
    id: 1, name: "A", business: "", phone: "404", email: "a@b.co",
    service: "junk", message: "", stage: "lead", package: "junk",
    depositPaid: false, approved: false, estimateCents: 0, zip: "30331",
    outOfArea: false, termsAgreedAt: 1, termsVersion: "x",
    quoteAmountCents: 0, quoteSentAt: 0, quoteAcceptedAt: 0,
    depositAmountCents: 5000, depositPaidAt: 0, paymentProvider: "",
    paymentSessionId: "", paymentIntentId: "", paymentMethodNote: "",
    paymentFlag: "", bookingStatus: "REQUESTED",
    pickupAddress: "1 Main St", scheduledDate: "2027-01-04",
    timeWindow: "8-10am", items: "couch", heavyItems: "", loadSize: "half",
    stairsAccess: "ground", parkingGate: "driveway",
    referralSource: "facebook", bestContact: "text anytime",
    onSitePerson: "A", onSitePhone: "404", hazardousItems: "none",
    donateVsTrash: "trash-all", pets: "none", backupDate: "2027-01-05",
    disposalSite: "", disposalFeeCents: 0, truckHelper: "",
    beforePhotosNote: "", afterPhotosNote: "", reviewAskSentAt: 0,
    invoiceSentAt: 0, actualCollectedCents: 0, profitSplitNote: "",
    helperPaidCents: 0, helperHours: "", followUpDate: "", archivedAt: 0, archiveReason: "",
    createdAt: 1, ...patch,
  };
}

describe("order capture", () => {
  it("enums cover form options", () => {
    expect(LOAD_SIZES).toContain("half");
    expect(TIME_WINDOWS).toContain("flexible");
    expect(REFERRAL_SOURCES).toContain("facebook");
    expect(DONATE_OPTIONS).toContain("donate-usable");
  });
  it("counts customer-complete order below 30 until owner closeout", () => {
    const n = orderCaptureCount(lead(), ["customer"]);
    expect(n).toBeGreaterThanOrEqual(17);
    expect(n).toBeLessThan(30);
  });
  it("full closeout reaches 30", () => {
    const full = lead({
      quoteAmountCents: 40000, depositPaid: true, paymentProvider: "stripe",
      disposalSite: "Welcome All", truckHelper: "U-Haul + helper",
      reviewAskSentAt: 2, invoiceSentAt: 2, actualCollectedCents: 40000,
      profitSplitNote: "70/20/10 done", helperPaidCents: 8000,
      helperHours: "4", followUpDate: "2027-01-12",
    });
    expect(orderCaptureCount(full, ["customer", "before", "after"])).toBe(30);
  });
});
