import { getDb } from "./db";
import { settings } from "./db/schema";
import { DEFAULT_RATES, type MovingRates } from "./pricing";

export interface PaymentLinks {
  payDepositUrl: string;
  payBalanceUrl: string;
  payBasicUrl: string;
  payCareUrl: string;
  payMovingUrl: string;
}

export interface BusinessSettings extends MovingRates, PaymentLinks {
  businessPhone: string;
}

/** Live Stripe payment links (created in Marquez's Stripe account).
 * Owner-editable on the settings page; empty string disables a link. */
export const DEFAULT_PAYMENT_LINKS: PaymentLinks = {
  payDepositUrl: "https://buy.stripe.com/5kQ3cxdB72uPgSXb1zcEw10",
  payBalanceUrl: "https://buy.stripe.com/eVqfZj0Ol9Xh46b6LjcEw13",
  payBasicUrl: "https://buy.stripe.com/dRm6oJgNjedxcCHedLcEw14",
  payCareUrl: "https://buy.stripe.com/14A8wR54B6L56ej7PncEw11",
  payMovingUrl: "https://buy.stripe.com/aFa3cx40xglFauz3z7cEw12",
};

export const DEFAULT_SETTINGS: BusinessSettings = {
  businessPhone: "(470) 866-0447",
  ...DEFAULT_RATES,
  ...DEFAULT_PAYMENT_LINKS,
};

function parseCents(value: string | undefined, fallback: number): number {
  if (value === undefined) return fallback;
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export async function getSettings(): Promise<BusinessSettings> {
  const db = await getDb();
  const rows = await db.select().from(settings).all();
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return {
    businessPhone: map.get("businessPhone") ?? DEFAULT_SETTINGS.businessPhone,
    rate1Cents: parseCents(map.get("rate1Cents"), DEFAULT_SETTINGS.rate1Cents),
    rate2Cents: parseCents(map.get("rate2Cents"), DEFAULT_SETTINGS.rate2Cents),
    rate3Cents: parseCents(map.get("rate3Cents"), DEFAULT_SETTINGS.rate3Cents),
    depositCents: parseCents(
      map.get("depositCents"),
      DEFAULT_SETTINGS.depositCents,
    ),
    payDepositUrl: map.get("payDepositUrl") ?? DEFAULT_SETTINGS.payDepositUrl,
    payBalanceUrl: map.get("payBalanceUrl") ?? DEFAULT_SETTINGS.payBalanceUrl,
    payBasicUrl: map.get("payBasicUrl") ?? DEFAULT_SETTINGS.payBasicUrl,
    payCareUrl: map.get("payCareUrl") ?? DEFAULT_SETTINGS.payCareUrl,
    payMovingUrl: map.get("payMovingUrl") ?? DEFAULT_SETTINGS.payMovingUrl,
  };
}

export async function saveSettings(input: BusinessSettings): Promise<void> {
  const db = await getDb();
  const entries: Array<[string, string]> = [
    ["businessPhone", input.businessPhone],
    ["rate1Cents", String(input.rate1Cents)],
    ["rate2Cents", String(input.rate2Cents)],
    ["rate3Cents", String(input.rate3Cents)],
    ["depositCents", String(input.depositCents)],
    ["payDepositUrl", input.payDepositUrl],
    ["payBalanceUrl", input.payBalanceUrl],
    ["payBasicUrl", input.payBasicUrl],
    ["payCareUrl", input.payCareUrl],
    ["payMovingUrl", input.payMovingUrl],
  ];
  for (const [key, value] of entries) {
    await db
      .insert(settings)
      .values({ key, value })
      .onConflictDoUpdate({ target: settings.key, set: { value } })
      .run();
  }
}
