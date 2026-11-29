import { desc, eq } from "drizzle-orm";
import { getDb } from "./db";
import { leads, type Lead, type NewLead } from "./db/schema";
import type { LeadStage } from "./domain";

export function listLeads(): Lead[] {
  return getDb().select().from(leads).orderBy(desc(leads.createdAt)).all();
}

export function createLead(input: Omit<NewLead, "id" | "createdAt">): Lead {
  return getDb()
    .insert(leads)
    .values({ ...input, createdAt: Date.now() })
    .returning()
    .get();
}

export function updateLead(
  id: number,
  patch: { stage?: LeadStage; depositPaid?: boolean },
): void {
  const set: Partial<{ stage: string; depositPaid: boolean }> = {};
  if (patch.stage !== undefined) set.stage = patch.stage;
  if (patch.depositPaid !== undefined) set.depositPaid = patch.depositPaid;
  if (Object.keys(set).length === 0) return;
  getDb().update(leads).set(set).where(eq(leads.id, id)).run();
}
