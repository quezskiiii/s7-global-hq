import { describe, expect, it } from "vitest";
import { canAdvance, customerStatus, orderRef } from "@/lib/domain";
import { hasDashboardAccess } from "@/lib/access";
import type { SessionUser } from "@/lib/auth";

describe("canAdvance (owner approval gate)", () => {
  it("blocks advancing an unapproved order", () => {
    expect(
      canAdvance({ approved: false, from: "lead", to: "claimed" }),
    ).toBe(false);
    expect(
      canAdvance({ approved: false, from: "lead", to: "live" }),
    ).toBe(false);
  });

  it("allows advancing once approved", () => {
    expect(
      canAdvance({ approved: true, from: "lead", to: "claimed" }),
    ).toBe(true);
    expect(
      canAdvance({ approved: true, from: "in-setup", to: "live" }),
    ).toBe(true);
  });

  it("always allows staying or moving back to lead", () => {
    expect(
      canAdvance({ approved: false, from: "lead", to: "lead" }),
    ).toBe(true);
    expect(
      canAdvance({ approved: false, from: "claimed", to: "lead" }),
    ).toBe(true);
  });
});

describe("customerStatus", () => {
  it("unapproved lead reads as awaiting approval at 15%", () => {
    const s = customerStatus({ stage: "lead", approved: false, service: "maps-full" });
    expect(s.pct).toBe(15);
    expect(s.label).toContain("awaiting owner approval");
  });

  it("approved lead and in-setup move the bar forward", () => {
    expect(
      customerStatus({ stage: "lead", approved: true, service: "maps-full" }).pct,
    ).toBe(35);
    expect(
      customerStatus({ stage: "in-setup", approved: true, service: "moving" }).label,
    ).toContain("Crew");
  });

  it("live completes the bar, with moving wording", () => {
    const maps = customerStatus({ stage: "live", approved: true, service: "maps-full" });
    const move = customerStatus({ stage: "live", approved: true, service: "moving" });
    expect(maps.pct).toBe(100);
    expect(move.label).toBe("Completed");
  });
});

describe("orderRef", () => {
  it("formats S7-0007 style references", () => {
    expect(orderRef(7)).toBe("S7-0007");
    expect(orderRef(12345)).toBe("S7-12345");
  });
});

describe("hasDashboardAccess", () => {
  const user = (email: string): SessionUser =>
    ({ id: 1, email, name: "Test" }) as SessionUser;

  it("owner passes, strangers do not (OWNER_EMAIL set)", () => {
    process.env.OWNER_EMAIL = "owner@example.com";
    expect(hasDashboardAccess(user("owner@example.com"), [])).toBe(true);
    expect(hasDashboardAccess(user("customer@example.com"), [])).toBe(false);
    expect(hasDashboardAccess(null, [])).toBe(false);
    delete process.env.OWNER_EMAIL;
  });

  it("invited team emails pass, case-insensitively", () => {
    process.env.OWNER_EMAIL = "owner@example.com";
    expect(
      hasDashboardAccess(user("Helper@Example.com"), ["helper@example.com"]),
    ).toBe(true);
    delete process.env.OWNER_EMAIL;
  });
});
