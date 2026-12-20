import { describe, expect, it } from "vitest";
import {
  customerStatus,
  isService,
  packageForService,
} from "@/lib/domain";
import { JUNK_MIN_HOURS, junkQuote, mapsBalanceDue } from "@/lib/pricing";
import { collectionFor } from "@/lib/payments";
import type { PaymentLinks } from "@/lib/settings";

const links: PaymentLinks = {
  payDepositUrl: "https://pay.example/deposit",
  payBalanceUrl: "https://pay.example/balance",
  payBasicUrl: "https://pay.example/basic",
  payCareUrl: "https://pay.example/care",
  payMovingUrl: "https://pay.example/moving-deposit",
};

describe("junk service registration", () => {
  it("is a real service with its own package", () => {
    expect(isService("junk")).toBe(true);
    expect(packageForService("junk")).toBe("junk");
  });

  it("customer status completes like other crew work", () => {
    expect(
      customerStatus({ stage: "live", approved: true, service: "junk" }).label,
    ).toBe("Completed");
    expect(
      customerStatus({ stage: "in-setup", approved: true, service: "junk" }).label,
    ).toContain("Crew");
  });
});

describe("junkQuote", () => {
  it("enforces the 2-hour minimum", () => {
    const q = junkQuote(2, 1);
    expect(q.billedHours).toBe(JUNK_MIN_HOURS);
    expect(q.totalCents).toBe(2 * 8500);
    expect(q.depositCents).toBe(5000);
    expect(q.dueDayOfCents).toBe(2 * 8500 - 5000);
  });

  it("bills actual hours above the minimum at crew rates", () => {
    expect(junkQuote(1, 3).totalCents).toBe(3 * 5000);
    expect(junkQuote(3, 2.5).totalCents).toBe(Math.round(2.5 * 12500));
  });

  it("rejects non-positive hours", () => {
    expect(() => junkQuote(2, 0)).toThrow();
    expect(() => junkQuote(2, -1)).toThrow();
  });
});

describe("junk money flow", () => {
  it("has no package balance (deposit + day-of labor only)", () => {
    expect(mapsBalanceDue("junk", "lead", false)).toBe(0);
  });

  it("collects nothing before owner approval", () => {
    const c = collectionFor(
      { service: "junk", pkg: "junk", stage: "lead", depositPaid: false, movingDepositCents: 5000 },
      links,
    );
    expect(c).toBeNull();
  });

  it("collects the $50 booking deposit after owner approval", () => {
    const c = collectionFor(
      {
        service: "junk",
        pkg: "junk",
        stage: "lead",
        depositPaid: false,
        approved: true,
        movingDepositCents: 5000,
      },
      links,
    );
    expect(c?.url).toBe("https://pay.example/moving-deposit");
    expect(c?.amountCents).toBe(5000);
  });

  it("collects nothing once the deposit is paid", () => {
    const c = collectionFor(
      {
        service: "junk",
        pkg: "junk",
        stage: "lead",
        depositPaid: true,
        movingDepositCents: 5000,
      },
      links,
    );
    expect(c).toBeNull();
  });
});
