import { describe, expect, it } from "vitest";
import {
  AUTHORIZATION_LABEL,
  AUTHORIZATION_LOG_LINE,
  THIRD_PARTY_DISCLOSURE,
  isMapsService,
} from "@/lib/disclosure";

describe("isMapsService", () => {
  it("matches every Maps package service", () => {
    expect(isMapsService("maps-full")).toBe(true);
    expect(isMapsService("maps-basic")).toBe(true);
    expect(isMapsService("maps-care")).toBe(true);
  });

  it("does not match local services", () => {
    expect(isMapsService("moving")).toBe(false);
    expect(isMapsService("junk")).toBe(false);
    expect(isMapsService("delivery")).toBe(false);
  });
});

describe("disclosure copy", () => {
  it("states independence from Google and Apple", () => {
    expect(THIRD_PARTY_DISCLOSURE).toContain("independent provider");
    expect(THIRD_PARTY_DISCLOSURE).toContain("not Google or Apple");
  });

  it("states listings are free and the customer keeps ownership", () => {
    expect(THIRD_PARTY_DISCLOSURE).toContain("free from Google and Apple");
    expect(THIRD_PARTY_DISCLOSURE).toContain("keep full ownership");
    expect(AUTHORIZATION_LABEL).toContain("I authorize S7 Maps & Moving");
    expect(AUTHORIZATION_LOG_LINE).toContain("Authorization confirmed");
  });

  it("makes no ranking or timeline guarantees", () => {
    expect(THIRD_PARTY_DISCLOSURE).toContain("never guarantee");
  });
});
