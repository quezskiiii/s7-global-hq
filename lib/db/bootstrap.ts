import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { DEFAULT_SETTINGS } from "../settings";
import type { Db } from "./index";
import { leads, settings, users, type NewLead } from "./schema";

const DEMO_EMAIL = "demo@s7maps.club";

/**
 * Demo data is seeded only where it belongs: local file databases and
 * deployments that explicitly opt in with SEED_DEMO=1 (previews). A real
 * production database (libsql:// without SEED_DEMO) starts clean — no
 * demo account, no sample leads.
 */
export function demoSeedAllowed(): boolean {
  if (process.env.SEED_DEMO === "1") return true;
  const url = process.env.DATABASE_URL ?? "";
  return url.startsWith("file:");
}

/**
 * First-run demo seed, mirroring scripts/seed.ts. Runs inside getDb() so a
 * fresh demo database is immediately usable: demo user, default settings,
 * sample pipeline leads. Idempotent — skips when the demo user already
 * exists. Inserts settings rows directly (never via saveSettings, which
 * would recurse into getDb() during initialization).
 */
export async function ensureSeeded(db: Db): Promise<void> {
  if (!demoSeedAllowed()) return;
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, DEMO_EMAIL))
    .get();
  if (existing) return;

  await db
    .insert(users)
    .values({
      email: DEMO_EMAIL,
      name: "Marquez (Demo)",
      passwordHash: bcrypt.hashSync("demo1234", 10),
      createdAt: Date.now(),
    })
    .run();

  const defaults: Array<[string, string]> = [
    ["businessPhone", DEFAULT_SETTINGS.businessPhone],
    ["rate1Cents", String(DEFAULT_SETTINGS.rate1Cents)],
    ["rate2Cents", String(DEFAULT_SETTINGS.rate2Cents)],
    ["rate3Cents", String(DEFAULT_SETTINGS.rate3Cents)],
    ["depositCents", String(DEFAULT_SETTINGS.depositCents)],
  ];
  for (const [key, value] of defaults) {
    await db.insert(settings).values({ key, value }).run();
  }

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const samples: Array<
    Omit<NewLead, "id" | "createdAt"> & { daysAgo: number }
  > = [
    {
      name: "Tanya Reed",
      business: "Tanya's Tacos",
      phone: "(404) 555-0119",
      email: "tanya@example.com",
      service: "maps-full",
      message: "New taco shop in East Point — not showing on Google yet.",
      stage: "in-setup",
      approved: true,
      package: "full",
      depositPaid: true,
      estimateCents: 0,
      daysAgo: 2,
    },
    {
      name: "Devon Carter",
      business: "QuickFix Phone Repair",
      phone: "(678) 555-0142",
      email: "devon@example.com",
      service: "maps-full",
      message: "Listing has the wrong address — sends customers to the old shop.",
      stage: "lead",
      package: "full",
      depositPaid: false,
      estimateCents: 0,
      daysAgo: 1,
    },
    {
      name: "Dr. Patel",
      business: "Bright Smile Dental",
      phone: "(770) 555-0177",
      email: "frontdesk@example.com",
      service: "maps-basic",
      message: "Just needs the basic listing claimed and corrected.",
      stage: "live",
      approved: true,
      package: "basic",
      depositPaid: false,
      estimateCents: 0,
      daysAgo: 9,
    },
    {
      name: "Marcus Lee",
      business: "Elite Cuts Barbershop",
      phone: "(404) 555-0130",
      email: "marcus@example.com",
      service: "maps-care",
      message: "Live and on Care — wants monthly photo updates.",
      stage: "care",
      approved: true,
      package: "care",
      depositPaid: false,
      estimateCents: 0,
      daysAgo: 20,
    },
    {
      name: "Jasmine Cole",
      business: "",
      phone: "(470) 555-0121",
      email: "jasmine@example.com",
      service: "moving",
      message:
        "Move date: 2026-12-05\nCrew: 2 movers, ~3 hrs\nAddresses/notes: 1BR apartment, 3rd floor stairs, to a storage unit in College Park.",
      stage: "lead",
      package: "moving",
      depositPaid: false,
      estimateCents: 25500,
      daysAgo: 0,
    },
    {
      name: "Andre Boyd",
      business: "",
      phone: "(404) 555-0164",
      email: "andre@example.com",
      service: "moving",
      message:
        "Move date: 2026-12-12\nCrew: 3 movers, ~3 hrs\nAddresses/notes: 3BR house load/unload, same neighborhood.",
      stage: "claimed",
      approved: true,
      package: "moving",
      depositPaid: true,
      estimateCents: 37500,
      daysAgo: 3,
    },
    {
      name: "Marcus Reed",
      business: "",
      phone: "(678) 555-0147",
      email: "marcus@example.com",
      service: "junk",
      message:
        "Pickup date: 2026-12-08\nCrew: 2 people, ~2 hrs (2-hr minimum)\nPickup address/items: Garage cleanout in Decatur — old couch, treadmill, boxes. Driveway access.\nDisposal/dump fees to be confirmed with the customer before work starts.",
      stage: "lead",
      package: "junk",
      depositPaid: false,
      estimateCents: 17000,
      daysAgo: 1,
    },
  ];

  for (const s of samples) {
    const { daysAgo, ...row } = s;
    await db
      .insert(leads)
      .values({ ...row, createdAt: now - daysAgo * day })
      .run();
  }
}
