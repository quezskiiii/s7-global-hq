import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "./db";
import {
  leadPhotos,
  leads,
  type Lead,
  type LeadPhoto,
  type NewLead,
} from "./db/schema";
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

/** Fields the dashboard / quote / webhook flows may patch on a lead. */
export interface LeadPatch {
  stage?: LeadStage;
  depositPaid?: boolean;
  approved?: boolean;
  quoteAmountCents?: number;
  quoteSentAt?: number;
  quoteAcceptedAt?: number;
  depositAmountCents?: number;
  depositPaidAt?: number;
  paymentProvider?: string;
  paymentSessionId?: string;
  paymentIntentId?: string;
  paymentMethodNote?: string;
  paymentFlag?: string;
  bookingStatus?: string;
  disposalSite?: string;
  disposalFeeCents?: number;
  truckHelper?: string;
  beforePhotosNote?: string;
  afterPhotosNote?: string;
  reviewAskSentAt?: number;
  invoiceSentAt?: number;
  actualCollectedCents?: number;
  profitSplitNote?: string;
  helperPaidCents?: number;
  helperHours?: string;
  followUpDate?: string;
  archivedAt?: number;
  archiveReason?: string;
}

export async function updateLead(id: number, patch: LeadPatch): Promise<void> {
  const set: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(patch)) {
    if (value !== undefined) set[key] = value;
  }
  if (Object.keys(set).length === 0) return;
  const db = await getDb();
  await db.update(leads).set(set).where(eq(leads.id, id)).run();
}

/** Permanently remove a lead (owner cleanup of test/junk entries). */
export async function deleteLead(id: number): Promise<void> {
  const db = await getDb();
  await db.delete(leadPhotos).where(eq(leadPhotos.leadId, id)).run();
  await db.delete(leads).where(eq(leads.id, id)).run();
}

export async function addLeadPhoto(input: {
  leadId: number;
  kind?: string;
  filename: string;
  contentType: string;
  bytes: Uint8Array;
}): Promise<LeadPhoto> {
  const db = await getDb();
  return db
    .insert(leadPhotos)
    .values({
      leadId: input.leadId,
      kind: input.kind ?? "customer",
      filename: input.filename.slice(0, 200),
      contentType: input.contentType,
      sizeBytes: input.bytes.length,
      dataBase64: Buffer.from(input.bytes).toString("base64"),
      createdAt: Date.now(),
    })
    .returning()
    .get();
}

export async function countLeadPhotos(
  leadId: number,
  kind = "customer",
): Promise<number> {
  const db = await getDb();
  const row = await db
    .select({ n: sql<number>`count(*)` })
    .from(leadPhotos)
    .where(sql`${leadPhotos.leadId} = ${leadId} and ${leadPhotos.kind} = ${kind}`)
    .get();
  return row?.n ?? 0;
}

export async function getLeadPhoto(id: number): Promise<LeadPhoto | null> {
  const db = await getDb();
  const row = await db
    .select()
    .from(leadPhotos)
    .where(eq(leadPhotos.id, id))
    .get();
  return row ?? null;
}

/** Photo ids per lead for the dashboard (metadata only, no image data). */
export async function listPhotoIdsByLead(): Promise<Map<number, number[]>> {
  const db = await getDb();
  const rows = await db
    .select({ id: leadPhotos.id, leadId: leadPhotos.leadId })
    .from(leadPhotos)
    .orderBy(leadPhotos.id)
    .all();
  const map = new Map<number, number[]>();
  for (const row of rows) {
    const list = map.get(row.leadId) ?? [];
    list.push(row.id);
    map.set(row.leadId, list);
  }
  return map;
}

/** Photo kinds per lead for the 20-point capture checklist. */
export async function listPhotoKindsByLead(): Promise<Map<number, string[]>> {
  const db = await getDb();
  const rows = await db
    .select({ leadId: leadPhotos.leadId, kind: leadPhotos.kind })
    .from(leadPhotos)
    .all();
  const map = new Map<number, string[]>();
  for (const row of rows) {
    const list = map.get(row.leadId) ?? [];
    if (!list.includes(row.kind)) list.push(row.kind);
    map.set(row.leadId, list);
  }
  return map;
}

/** Photo id+kind per lead for labeled dashboard grids. */
export async function listPhotosByLead(): Promise<Map<number, Array<{ id: number; kind: string }>>> {
  const db = await getDb();
  const rows = await db.select({ id: leadPhotos.id, leadId: leadPhotos.leadId, kind: leadPhotos.kind }).from(leadPhotos).orderBy(leadPhotos.id).all();
  const map = new Map<number, Array<{ id: number; kind: string }>>();
  for (const row of rows) { const l = map.get(row.leadId) ?? []; l.push({ id: row.id, kind: row.kind }); map.set(row.leadId, l); }
  return map;
}
