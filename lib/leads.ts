import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "./db";
import { leads, type Lead, type NewLead } from "./db/schema";
import type { LeadStage } from "./domain";

export async function listLeads(): Promise<Lead[]> {
  const db = await getDb();
  return db.select().from(leads).orderBy(desc(leads.createdAt)).all();
}

export async function getLead(id: number): Promise<Lead | null> {
  const db = await getDb();
  const row = await db.select().from(leads).where(eq(leads.id, id)).get();
  return row ?? null;
}

/** A customer's own requests — matched by account email, nothing else. */
export async function listLeadsForEmail(email: string): Promise<Lead[]> {
  const db = await getDb();
  return db
    .select()
    .from(leads)
    .where(sql`lower(${leads.email}) = ${email.trim().toLowerCase()}`)
    .orderBy(desc(leads.createdAt))
    .all();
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
  patch: { stage?: LeadStage; depositPaid?: boolean; approved?: boolean },
): Promise<void> {
  const set: Partial<{
    stage: string;
    depositPaid: boolean;
    approved: boolean;
  }> = {};
  if (patch.stage !== undefined) set.stage = patch.stage;
  if (patch.depositPaid !== undefined) set.depositPaid = patch.depositPaid;
  if (patch.approved !== undefined) set.approved = patch.approved;
  if (Object.keys(set).length === 0) return;
  const db = await getDb();
  await db.update(leads).set(set).where(eq(leads.id, id)).run();
}

/** Permanently remove a lead (owner cleanup of test/junk entries). */
export async function deleteLead(id: number): Promise<void> {
  const db = await getDb();
  await db.delete(leads).where(eq(leads.id, id)).run();
}
