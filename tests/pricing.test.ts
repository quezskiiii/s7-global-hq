import { describe, expect, it } from "vitest";
import {
  DEFAULT_RATES,
  mapsBalanceDue,
  movingQuote,
  type CrewSize,
  type MovingRates,
} from "@/lib/pricing";

describe("movingQuote", () => {
  it("prices 2 movers for 3 hours at the default $85/hr", () => {
    const q = movingQuote(2, 3);
    expect(q.hourlyRateCents).toBe(8500);
    expect(q.laborCents).toBe(25500);
    expect(q.totalCents).toBe(25500);
  });

  it("prices 1 mover at the default $50/hr", () => {
    const q = movingQuote(1, 2);
    expect(q.hourlyRateCents).toBe(5000);
    expect(q.laborCents).toBe(10000);
    expect(q.totalCents).toBe(10000);
  });

  it("splits the $50 booking deposit off the total", () => {
    const q = movingQuote(2, 3);
    expect(q.depositCents).toBe(5000);
    expect(q.dueDayOfCents).toBe(20500);
  });

  it("prices 3 movers at the default $125/hr", () => {
    const q = movingQuote(3, 2);
    expect(q.hourlyRateCents).toBe(12500);
    expect(q.laborCents).toBe(25000);
    expect(q.dueDayOfCents).toBe(20000);
  });

  it("supports fractional hours", () => {
    expect(movingQuote(3, 1.5).laborCents).toBe(18750);
  });

  it("respects custom rates from settings", () => {
    const rates: MovingRates = {
      rate1Cents: 6000,
      rate2Cents: 10000,
      rate3Cents: 15000,
      depositCents: 7500,
    };
    const q = movingQuote(2, 4, rates);
    expect(q.laborCents).toBe(40000);
    expect(q.depositCents).toBe(7500);
    expect(q.dueDayOfCents).toBe(32500);
  });

  it("never lets the deposit exceed the labor total", () => {
    const q = movingQuote(2, 0.5);
    expect(q.laborCents).toBe(4250);
    expect(q.depositCents).toBe(4250);
    expect(q.dueDayOfCents).toBe(0);
  });

  it("rejects invalid crew sizes and hours", () => {
    expect(() => movingQuote(5 as CrewSize, 2)).toThrow(RangeError);
    expect(() => movingQuote(2, 0)).toThrow(RangeError);
    expect(() => movingQuote(2, -1)).toThrow(RangeError);
    expect(() => movingQuote(2, Number.NaN)).toThrow(RangeError);
  });

  it("uses the documented default rates", () => {
    expect(DEFAULT_RATES).toEqual({
      rate1Cents: 5000,
      rate2Cents: 8500,
      rate3Cents: 12500,
      depositCents: 5000,
    });
  });
});

describe("mapsBalanceDue", () => {
  it("Full Setup owes deposit + balance before going live", () => {
    expect(mapsBalanceDue("full", "lead", false)).toBe(25000);
    expect(mapsBalanceDue("full", "claimed", false)).toBe(25000);
  });

  it("Full Setup owes only the $125 balance once the deposit is paid", () => {
    expect(mapsBalanceDue("full", "claimed", true)).toBe(12500);
    expect(mapsBalanceDue("full", "in-setup", true)).toBe(12500);
  });

  it("Full Setup still owes the $125 balance at Live once the deposit is paid", () => {
    expect(mapsBalanceDue("full", "live", true)).toBe(12500);
    expect(mapsBalanceDue("full", "care", true)).toBe(0);
  });

  it("Full Setup at Live with no deposit paid owes deposit + balance", () => {
    expect(mapsBalanceDue("full", "live", false)).toBe(25000);
  });

  it("Basic Listing owes the full $150 until Care — it comes due at Live", () => {
    expect(mapsBalanceDue("basic", "lead", false)).toBe(15000);
    expect(mapsBalanceDue("basic", "in-setup", false)).toBe(15000);
    expect(mapsBalanceDue("basic", "live", false)).toBe(15000);
    expect(mapsBalanceDue("basic", "care", false)).toBe(0);
  });

  it("Care plans, moving jobs, and delivery carry no package balance", () => {
    expect(mapsBalanceDue("care", "lead", false)).toBe(0);
    expect(mapsBalanceDue("care", "in-setup", false)).toBe(0);
    expect(mapsBalanceDue("moving", "lead", false)).toBe(0);
    expect(mapsBalanceDue("delivery", "lead", false)).toBe(0);
  });
});
