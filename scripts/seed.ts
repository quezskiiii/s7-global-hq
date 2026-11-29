import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "../lib/db";
import { leads, users, type NewLead } from "../lib/db/schema";
import { DEFAULT_SETTINGS, saveSettings } from "../lib/settings";

const DEMO_EMAIL = "demo@s7maps.club";
const DEMO_PASSWORD = "demo1234";

async function main(): Promise<void> {
  const db = await getDb();

  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, DEMO_EMAIL))
    .get();
  if (!existing) {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    await db.insert(users)
      .values({
        email: DEMO_EMAIL,
        name: "Marquez (Demo)",
        passwordHash,
        createdAt: Date.now(),
      })
      .run();
    console.log(`Seeded demo user: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  } else {
    console.log("Demo user already exists — skipping.");
  }

  await saveSettings(DEFAULT_SETTINGS);
  console.log("Settings seeded with defaults.");

  const count = (await db.select().from(leads).all()).length;
  if (count > 0) {
    console.log(`Leads table already has ${count} rows — skipping samples.`);
    return;
  }

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const samples: Array<Omit<NewLead, "id" | "createdAt"> & { daysAgo: number }> = [
    {
      name: "Tanya Reed",
      business: "Tanya's Tacos",
      phone: "(404) 555-0119",
      email: "tanya@example.com",
      service: "maps-full",
      message: "New taco shop in East Point — not showing on Google yet.",
      stage: "in-setup",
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
      package: "moving",
      depositPaid: true,
      estimateCents: 37500,
      daysAgo: 3,
    },
  ];

  for (const s of samples) {
    const { daysAgo, ...row } = s;
    await db.insert(leads)
      .values({ ...row, createdAt: now - daysAgo * day })
      .run();
  }
  console.log(`Seeded ${samples.length} sample leads.`);
}

main()
  .then(() => process.exit(0))
  .catch((err: unknown) => {
    console.error(err);
    process.exit(1);
  });
