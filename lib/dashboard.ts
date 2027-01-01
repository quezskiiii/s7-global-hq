/** Pure dashboard helpers: aging, follow-ups, search, CSV, scoreboard. */
import { orderRef, todayEastern } from "./domain";
import { effectiveBookingStatus } from "./quote";
import type { Lead } from "./db/schema";

export function daysSince(ms: number, now: number = Date.now()): number {
  return ms > 0 ? Math.max(0, Math.floor((now - ms) / 86_400_000)) : 0;
}

/** Deposit pending aging label, or "" when not pending. */
export function depositAgingLabel(lead: Lead, now: number = Date.now()): string {
  if (lead.depositPaid || lead.quoteSentAt <= 0) return "";
  const d = daysSince(lead.quoteSentAt, now);
  return d === 0 ? "quoted today, deposit unpaid" : `quoted ${d}d ago, deposit unpaid`;
}

/** Follow-up due/overdue (explicit date, or Day2/Day5 after quote). */
export function followUpDue(lead: Lead, today: string = todayEastern()): boolean {
  if (lead.archivedAt > 0) return false;
  const status = effectiveBookingStatus(lead);
  if (status === "COMPLETED" || status === "CANCELLED") return false;
  if (lead.followUpDate) return lead.followUpDate <= today;
  if (lead.quoteSentAt > 0 && !lead.depositPaid) return daysSince(lead.quoteSentAt) >= 2;
  return false;
}

export function leadHaystack(lead: Lead): string {
  return [lead.name, lead.business, lead.email, lead.phone, lead.message,
    lead.zip, lead.pickupAddress, orderRef(lead.id), lead.referralSource,
    lead.scheduledDate, lead.service, lead.bookingStatus, lead.items,
    lead.onSitePerson, lead.onSitePhone].join(" ").toLowerCase();
}

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function leadsToCsv(leads: Lead[]): string {
  const head = ["ref","created","name","business","phone","email","service","status","date","window","zip","address","source","quote","deposit_paid","collected","follow_up","archived"];
  const rows = leads.map((l) => [orderRef(l.id), new Date(l.createdAt).toISOString(), l.name, l.business, l.phone, l.email, l.service, effectiveBookingStatus(l), l.scheduledDate, l.timeWindow, l.zip, l.pickupAddress, l.referralSource || "unknown", (l.quoteAmountCents/100).toFixed(2), l.depositPaid ? "yes" : "no", (l.actualCollectedCents/100).toFixed(2), l.followUpDate, l.archivedAt > 0 ? l.archiveReason || "archived" : ""].map(csvCell).join(","));
  return [head.join(","), ...rows].join("\n");
}

export interface SourceScore { source: string; leads: number; quoted: number; deposits: number; collectedCents: number; }

export function scoreboardBySource(leads: Lead[]): SourceScore[] {
  const map = new Map<string, SourceScore>();
  for (const l of leads) {
    const source = l.referralSource || "unknown";
    const row = map.get(source) ?? { source, leads: 0, quoted: 0, deposits: 0, collectedCents: 0 };
    row.leads += 1;
    if (l.quoteSentAt > 0) row.quoted += 1;
    if (l.depositPaid) row.deposits += 1;
    row.collectedCents += l.actualCollectedCents;
    map.set(source, row);
  }
  return [...map.values()].sort((a, b) => b.collectedCents - a.collectedCents || b.leads - a.leads);
}

export interface PipelineStats { quotedCents: number; depositsPendingCents: number; collectedWeekCents: number; dueFollowUps: number; todayJobs: number; }

export function pipelineStats(leads: Lead[], now: number = Date.now()): PipelineStats {
  const today = todayEastern(new Date(now));
  const weekAgo = now - 7 * 86_400_000;
  const active = leads.filter((l) => l.archivedAt === 0);
  return {
    quotedCents: active.filter((l) => !l.depositPaid).reduce((s, l) => s + l.quoteAmountCents, 0),
    depositsPendingCents: active.filter((l) => l.quoteSentAt > 0 && !l.depositPaid).reduce((s, l) => s + l.depositAmountCents, 0),
    collectedWeekCents: active.filter((l) => l.createdAt >= weekAgo).reduce((s, l) => s + l.actualCollectedCents, 0),
    dueFollowUps: active.filter((l) => followUpDue(l, today)).length,
    todayJobs: active.filter((l) => l.scheduledDate === today).length,
  };
}
