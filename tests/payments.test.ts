import { describe, expect, it } from "vitest";
import { collectionFor, type CollectionInput } from "@/lib/payments";
import type { PaymentLinks } from "@/lib/settings";

const LINKS: PaymentLinks = {
  payDepositUrl: "https://pay.example/deposit",
  payBalanceUrl: "https://pay.example/balance",
  payBasicUrl: "https://pay.example/basic",
  payCareUrl: "https://pay.example/care",
  payMovingUrl: "https://pay.example/moving",
};

function input(partial: Partial<CollectionInput>): CollectionInput {
  return {
    service: "maps-full",
    pkg: "full",
    stage: "lead",
    depositPaid: false,
    movingDepositCents: 5000,
    ...partial,
  };
}

describe("collectionFor", () => {
  it("full setup with unpaid deposit collects the $125 deposit", () => {
    const c = collectionFor(input({}), LINKS);
    expect(c?.amountCents).toBe(12500);
    expect(c?.url).toBe(LINKS.payDepositUrl);
  });

  it("full setup with deposit paid, not yet live, collects the $125 balance", () => {
    const c = collectionFor(input({ stage: "in-setup", depositPaid: true }), LINKS);
    expect(c?.amountCents).toBe(12500);
    expect(c?.url).toBe(LINKS.payBalanceUrl);
  });

  it("full setup live with deposit paid still collects the $125 balance", () => {
    const c = collectionFor(input({ stage: "live", depositPaid: true }), LINKS);
    expect(c?.amountCents).toBe(12500);
    expect(c?.url).toBe(LINKS.payBalanceUrl);
  });

  it("full setup collects nothing once the client reaches Care", () => {
    expect(
      collectionFor(input({ stage: "care", depositPaid: true }), LINKS),
    ).toBeNull();
  });

  it("basic listing collects $150 only around go-live", () => {
    const base = { service: "maps-basic", pkg: "basic" as const };
    expect(collectionFor(input({ ...base, stage: "lead" }), LINKS)).toBeNull();
    const live = collectionFor(input({ ...base, stage: "live" }), LINKS);
    expect(live?.amountCents).toBe(15000);
    expect(live?.url).toBe(LINKS.payBasicUrl);
    expect(collectionFor(input({ ...base, stage: "care" }), LINKS)).toBeNull();
  });

  it("care lead offers the subscription until on Care", () => {
    const base = { service: "maps-care", pkg: "care" as const };
    const c = collectionFor(input({ ...base, stage: "lead" }), LINKS);
    expect(c?.amountCents).toBe(9900);
    expect(c?.url).toBe(LINKS.payCareUrl);
    expect(collectionFor(input({ ...base, stage: "care" }), LINKS)).toBeNull();
  });

  it("Care Pro is the single $99/mo care plan and uses the care link", () => {
    const base = { service: "maps-care", pkg: "care" as const };
    const c = collectionFor(input({ ...base, stage: "lead" }), LINKS);
    expect(c?.label).toBe("Start Maps Care Pro");
    expect(c?.amountCents).toBe(9900);
    expect(c?.url).toBe(LINKS.payCareUrl);
  });

  it("delivery collects nothing online — it is custom-quote", () => {
    expect(
      collectionFor(input({ service: "delivery", pkg: "delivery" }), LINKS),
    ).toBeNull();
  });

  it("moving collects the booking deposit only after owner approval, until paid", () => {
    const base = { service: "moving", pkg: "moving" as const };
    expect(collectionFor(input({ ...base }), LINKS)).toBeNull();
    const c = collectionFor(input({ ...base, approved: true }), LINKS);
    expect(c?.amountCents).toBe(5000);
    expect(c?.url).toBe(LINKS.payMovingUrl);
    expect(
      collectionFor(input({ ...base, approved: true, depositPaid: true }), LINKS),
    ).toBeNull();
  });

  it("an empty link disables collection", () => {
    const noDeposit = { ...LINKS, payDepositUrl: "" };
    expect(collectionFor(input({}), noDeposit)).toBeNull();
  });
});
