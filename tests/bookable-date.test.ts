import { describe, expect, it } from "vitest";
import { isBookableDate, todayEastern } from "@/lib/domain";

describe("isBookableDate", () => {
  const today = "2026-11-29";
  it("accepts today and future dates", () => {
    expect(isBookableDate("2026-11-29", today)).toBe(true);
    expect(isBookableDate("2026-12-25", today)).toBe(true);
    expect(isBookableDate("2027-01-01", today)).toBe(true);
  });
  it("rejects past dates", () => {
    expect(isBookableDate("2026-11-28", today)).toBe(false);
    expect(isBookableDate("2025-01-01", today)).toBe(false);
  });
  it("rejects malformed and impossible dates", () => {
    expect(isBookableDate("11/29/2026", today)).toBe(false);
    expect(isBookableDate("2026-02-30", today)).toBe(false);
    expect(isBookableDate("", today)).toBe(false);
  });
});

describe("todayEastern", () => {
  it("returns a YYYY-MM-DD string", () => {
    expect(todayEastern(new Date("2026-11-29T12:00:00Z"))).toMatch(
      /^\d{4}-\d{2}-\d{2}$/,
    );
  });
  it("uses the New York date, not UTC, near midnight", () => {
    // 2026-11-30 02:00 UTC is still Nov 29 in New York (EST, UTC-5).
    expect(todayEastern(new Date("2026-11-30T02:00:00Z"))).toBe("2026-11-29");
  });
});
