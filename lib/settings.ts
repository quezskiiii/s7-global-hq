import { getDb } from "./db";
import { settings } from "./db/schema";
import { DEFAULT_RATES, type MovingRates } from "./pricing";

export interface BusinessSettings extends MovingRates {
  businessPhone: string;
}

export const DEFAULT_SETTINGS: BusinessSettings = {
  businessPhone: "(470) 866-0447",
  ...DEFAULT_RATES,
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
  ];
  for (const [key, value] of entries) {
    await db
      .insert(settings)
      .values({ key, value })
      .onConflictDoUpdate({ target: settings.key, set: { value } })
      .run();
  }
}
