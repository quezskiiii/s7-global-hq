import { describe, expect, it } from "vitest";
import {
  PM_DOCS,
  PM_FAQS,
  PM_SERVICES,
  PM_STEPS,
  PM_TIERS,
} from "@/lib/property-managers";

const ALL_COPY = JSON.stringify({
  PM_DOCS,
  PM_FAQS,
  PM_SERVICES,
  PM_STEPS,
  PM_TIERS,
});

describe("property-manager page copy", () => {
  it("makes no licensed/insured/bonded or 24/7 claims", () => {
    expect(ALL_COPY).not.toMatch(/\blicensed\b/i);
    expect(ALL_COPY).not.toMatch(/\binsured\b/i);
    expect(ALL_COPY).not.toMatch(/\bbonded\b/i);
    expect(ALL_COPY).not.toContain("24/7");
  });

  it("uses the honest vendor-documents placeholder", () => {
    expect(ALL_COPY).toContain(
      "Insurance and vendor documents available on request as coverage is finalized",
    );
    expect(ALL_COPY).toContain("W-9 available on request");
  });

  it("shows the locked flat tiers and deposit rule", () => {
    expect(PM_TIERS.map((t) => t.price)).toEqual([
      "from $125",
      "from $249",
      "from $349",
      "from $499",
      "$599–$799",
    ]);
    expect(ALL_COPY).toContain("not a confirmed appointment");
  });
});
