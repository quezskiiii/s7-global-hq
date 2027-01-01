import { describe, expect, it } from "vitest";
import { LOCAL_PAGES, localPage } from "@/lib/local-pages";

describe("local rank-and-rent pages", () => {
  it("has the three synced routes with SEO + FAQ", () => {
    expect(LOCAL_PAGES.map((p) => p.slug)).toEqual([
      "estate-cleanout-south-atlanta",
      "dumpster-rental-newnan-peachtree",
      "local-moving-peachtree-fayetteville",
    ]);
    for (const p of LOCAL_PAGES) {
      expect(p.metaTitle.length).toBeGreaterThan(20);
      expect(p.metaDescription.length).toBeGreaterThan(40);
      expect(p.faqs.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("never claims licensed/insured for S7 or shows a personal cell", () => {
    const all = JSON.stringify(LOCAL_PAGES);
    expect(all).not.toMatch(/we are (licensed|insured|bonded)/i);
    expect(all).not.toMatch(/470-494-5855/);
  });

  it("moving page is licensed-movers-only referral, S7 not the mover", () => {
    const moving = localPage("local-moving-peachtree-fayetteville");
    expect(moving.note).toMatch(/not a licensed mover/i);
    expect(moving.faqs[0]?.a).toMatch(/not the mover/i);
  });
});
