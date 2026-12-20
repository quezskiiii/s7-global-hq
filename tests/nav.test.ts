import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { MOBILE_EXTRA_LINKS, NAV_LINKS } from "@/lib/nav";

describe("nav map", () => {
  it("every internal link resolves to a route", () => {
    for (const l of [...NAV_LINKS, ...MOBILE_EXTRA_LINKS]) {
      if (l.external) { expect(l.href).toMatch(/^https:\/\/s7globalmoneygroup\.myshopify\.com/); continue; }
      expect(existsSync(`app${l.href}/page.tsx`), l.href).toBe(true);
    }
  });
  it("covers junk, PM, moving, pricing, shop", () => {
    expect(NAV_LINKS.map((l) => l.label)).toEqual([
      "Junk Removal", "Property Managers", "Moving", "Pricing", "Shop / Money Group",
    ]);
  });
});
