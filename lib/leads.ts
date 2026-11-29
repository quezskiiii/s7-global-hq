import { desc, eq } from "drizzle-orm";
import { getDb } from "./db";
import { leads, type Lead, type NewLead } from "./db/schema";
import type { LeadStage } from "./domain";

export async function listLeads(): Promise<Lead[]> {
  const db = await getDb();
  return db.select().from(leads).orderBy(desc(leads.createdAt)).all();
}

export async function createLead(
  input: Omit<NewLead, "id" | "createdAt">,
): Promise<Lead> {
  const db = await getDb();
  return db
    .insert(leads)
    .values({ ...input, createdAt: Date.now() })
    .returning()
    .get();
}

export async function updateLead(
  id: number,
  patch: { stage?: LeadStage; depositPaid?: boolean },
): Promise<void> {
  const set: Partial<{ stage: string; depositPaid: boolean }> = {};
  if (patch.stage !== undefined) set.stage = patch.stage;
  if (patch.depositPaid !== undefined) set.depositPaid = patch.depositPaid;
  if (Object.keys(set).length === 0) return;
  const db = await getDb();
  await db.update(leads).set(set).where(eq(leads.id, id)).run();
}
