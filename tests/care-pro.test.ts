import { describe, expect, it } from "vitest";
import {
  isService,
  packageForService,
  PACKAGE_LABELS,
  SERVICE_LABELS,
  toPackage,
} from "@/lib/domain";
import { MAPS_PRICES } from "@/lib/pricing";

describe("Maps Care Pro — the single care plan ($99/mo)", () => {
  it("is a valid, labeled intake service", () => {
    expect(isService("maps-care")).toBe(true);
    expect(SERVICE_LABELS["maps-care"]).toBe("Maps Care Pro");
  });
  it("maps to the care package at $99/mo — there is no $150 tier", () => {
    expect(packageForService("maps-care")).toBe("care");
    expect(MAPS_PRICES.careMonthly).toBe(9900);
    expect(PACKAGE_LABELS.care).toBe("Maps Care Pro $99/mo");
  });
  it("the retired maps-care-pro service no longer exists", () => {
    expect(isService("maps-care-pro")).toBe(false);
  });
  it("legacy care-pro package values coerce to care", () => {
    expect(toPackage("care-pro")).toBe("care");
  });
  it("delivery is a valid service that maps to the delivery package", () => {
    expect(isService("delivery")).toBe(true);
    expect(packageForService("delivery")).toBe("delivery");
  });
});
