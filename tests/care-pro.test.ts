import { describe, expect, it } from "vitest";
import { isService, packageForService, SERVICE_LABELS } from "@/lib/domain";

describe("Maps Care Pro service", () => {
  it("is a valid, labeled intake service", () => {
    expect(isService("maps-care-pro")).toBe(true);
    expect(SERVICE_LABELS["maps-care-pro"]).toBe("Maps Care Pro");
  });
  it("maps to the care-pro package (no $99 link is ever used for it)", () => {
    expect(packageForService("maps-care-pro")).toBe("care-pro");
  });
});
