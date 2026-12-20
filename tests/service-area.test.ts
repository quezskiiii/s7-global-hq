import { describe, expect, it } from "vitest";
import {
  CORE_SERVICE_ZIPS,
  isCoreServiceZip,
  isValidZip,
  normalizeZip,
} from "@/lib/service-area";

describe("service area ZIPs", () => {
  it("accepts core South Atlanta ZIPs", () => {
    for (const zip of ["30331", "30337", "30344", "30349", "30354"]) {
      expect(isCoreServiceZip(zip)).toBe(true);
    }
    expect(CORE_SERVICE_ZIPS).toContain("30331");
  });

  it("flags valid but out-of-area ZIPs", () => {
    expect(isValidZip("30303")).toBe(true); // Downtown — valid, not core
    expect(isCoreServiceZip("30303")).toBe(false);
    expect(isCoreServiceZip("90210")).toBe(false);
  });

  it("rejects invalid ZIP formats", () => {
    for (const bad of ["", "3033", "303311", "abcde", "30331-123", " 3033a"]) {
      expect(normalizeZip(bad)).toBeNull();
      expect(isValidZip(bad)).toBe(false);
      expect(isCoreServiceZip(bad)).toBe(false);
    }
  });

  it("normalizes ZIP+4 and whitespace to 5 digits", () => {
    expect(normalizeZip("30331-1234")).toBe("30331");
    expect(normalizeZip(" 30344 ")).toBe("30344");
    expect(isCoreServiceZip("30344-9999")).toBe(true);
  });
});
