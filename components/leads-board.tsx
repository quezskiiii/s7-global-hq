"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Download, RefreshCw, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState } from "./states";
import { LeadCard } from "./lead-card";
import type { LeadPhotoRef } from "./lead-photos";
import { BOOKING_STATUSES, BOOKING_STATUS_LABELS, STAGES, STAGE_LABELS, isLaborService, toStage, todayEastern, type BookingStatus, type LeadStage } from "@/lib/domain";
import { effectiveBookingStatus } from "@/lib/quote";
import { followUpDue, leadHaystack, leadsToCsv, scoreboardBySource } from "@/lib/dashboard";
import type { PaymentLinks } from "@/lib/settings";
import { formatCents } from "@/lib/utils";
import type { Lead } from "@/lib/db/schema";

const PAGE = 10;
type View = "all" | "today" | "followup" | "awaiting" | "archived" | "completed";

export function LeadsBoard({ initialLeads, links, movingDepositCents, photosByLead: initialPhotos = {}, photoIdsByLead = {}, stripeConfigured = false }: {
  initialLeads: Lead[]; links: PaymentLinks; movingDepositCents: number;
  photosByLead?: Record<number, LeadPhotoRef[]>; photoIdsByLead?: Record<number, number[]>;
  stripeConfigured?: boolean;
}) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [photosByLead, setPhotosByLead] = useState<Record<number, LeadPhotoRef[]>>(() =>
    Object.keys(initialPhotos).length ? initialPhotos
      : Object.fromEntries(Object.entries(photoIdsByLead).map(([k, ids]) => [k, ids.map((id) => ({ id, kind: "customer" }))])));
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<"all" | LeadStage>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | BookingStatus>("all");
  const [view, setView] = useState<View>("all");
  const [shown, setShown] = useState(PAGE);
  const [error, setError] = useState("");
  const [lastSync, setLastSync] = useState("");
  const seenIds = useRef(new Set(initialLeads.map((l) => l.id)));
  const [newIds, setNewIds] = useState<Set<number>>(new Set());

  async function refresh(): Promise<void> {
    try {
      const res = await fetch("/api/leads", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { leads: Lead[]; photosByLead: Record<number, LeadPhotoRef[]> };
      const fresh = data.leads.filter((l) => !seenIds.current.has(l.id)).map((l) => l.id);
      if (fresh.length) setNewIds((prev) => new Set([...prev, ...fresh]));
      data.leads.forEach((l) => seenIds.current.add(l.id));
      setLeads(data.leads);
      setPhotosByLead(data.photosByLead);
      setLastSync(new Date().toLocaleTimeString());
    } catch { /* keep current board on transient failure */ }
  }
  useEffect(() => {
    const t = setInterval(() => void refresh(), 30_000);
    return () => clearInterval(t);
  }, []);

  const today = todayEastern();
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((lead) => {
      const status = effectiveBookingStatus(lead);
      if (view === "archived" ? lead.archivedAt === 0 : lead.archivedAt > 0) return false;
      if (view === "today" && lead.scheduledDate !== today) return false;
      if (view === "followup" && !followUpDue(lead, today)) return false;
      if (view === "awaiting" && lead.approved) return false;
      if (view === "completed" && status !== "COMPLETED" && toStage(lead.stage) !== "live" && toStage(lead.stage) !== "care") return false;
      if (view === "all" && status === "COMPLETED" && isLaborService(lead.service)) return false; // completed collapsed out of main list
      if (stageFilter !== "all" && (isLaborService(lead.service) || toStage(lead.stage) !== stageFilter)) return false;
      if (statusFilter !== "all" && (!isLaborService(lead.service) || status !== statusFilter)) return false;
      return !q || leadHaystack(lead).includes(q);
    });
  }, [leads, query, stageFilter, statusFilter, view, today]);

  const schedule = useMemo(() => leads
    .filter((l) => isLaborService(l.service) && l.archivedAt === 0 && l.scheduledDate >= today && effectiveBookingStatus(l) !== "COMPLETED")
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate)).slice(0, 8), [leads, today]);
  const scores = useMemo(() => scoreboardBySource(leads), [leads]);

  async function patch(lead: Lead, body: Record<string, unknown>): Promise<void> {
    setError("");
    const optimistic: Partial<Lead> = {};
    if (typeof body.approved === "boolean") optimistic.approved = body.approved;
    if (typeof body.depositPaid === "boolean") optimistic.depositPaid = body.depositPaid;
    if (typeof body.stage === "string") optimistic.stage = body.stage;
    if (body.archived === true) { optimistic.archivedAt = Date.now(); optimistic.archiveReason = String(body.archiveReason ?? "Declined"); }
    if (body.archived === false) { optimistic.archivedAt = 0; optimistic.archiveReason = ""; }
    setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, ...optimistic } : l)));
    try {
      const res = await fetch(`/api/leads/${lead.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error("Update failed.");
      setNewIds((prev) => { const n = new Set(prev); n.delete(lead.id); return n; });
    } catch {
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? lead : l)));
      setError("That update did not save — check your connection and try again.");
    }
  }
  async function removeLead(lead: Lead): Promise<void> {
    try {
      const res = await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed.");
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
    } catch { setError("That delete did not go through — try again."); }
  }
  function exportCsv(): void {
    const blob = new Blob([leadsToCsv(filtered)], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `s7-leads-${today}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
  const chip = (active: boolean) => `rounded-full border px-3 py-1 text-sm ${active ? "border-cyan-400 bg-cyan-950 text-cyan-200" : "border-slate-700 text-slate-300"}`;
  const views: Array<[View, string]> = [["all", "All active"], ["today", `Today (${leads.filter((l) => l.scheduledDate === today && l.archivedAt === 0).length})`], ["followup", `Follow-up due (${leads.filter((l) => followUpDue(l, today)).length})`], ["awaiting", `Awaiting approval (${leads.filter((l) => !l.approved && l.archivedAt === 0).length})`], ["completed", "Completed"], ["archived", `Archived (${leads.filter((l) => l.archivedAt > 0).length})`]];

  return (
    <div className="grid gap-6">
      {error && <ErrorState message={error} />}
      {newIds.size > 0 && <p className="rounded-lg border border-cyan-700 bg-cyan-950/50 p-3 text-cyan-200">{newIds.size} new order{newIds.size > 1 ? "s" : ""} since you opened this page.</p>}
      <section className="grid gap-2">
        <h2 className="flex items-center gap-2 text-lg font-bold"><CalendarDays className="h-5 w-5 text-cyan-400" /> Schedule — today &amp; upcoming</h2>
        {schedule.length === 0 ? <p className="text-sm text-slate-400">No upcoming crew jobs scheduled.</p> : (
          <ul className="grid gap-1.5">{schedule.map((job) => (
            <li key={job.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-sm">
              <span className="font-semibold">{job.scheduledDate === today ? "Today" : job.scheduledDate}{job.timeWindow ? ` ${job.timeWindow}` : ""}</span>
              <span>{job.name}</span><Badge>{job.service}</Badge>
              <span className="text-slate-400">{job.pickupAddress} {job.zip}</span>
              <span className="ml-auto font-semibold text-cyan-300">{formatCents(job.quoteAmountCents || job.estimateCents)}</span>
              <Badge>{BOOKING_STATUS_LABELS[effectiveBookingStatus(job)]}</Badge>
            </li>))}</ul>
        )}
      </section>
      <div className="flex flex-wrap items-center gap-2">
        {views.map(([v, label]) => <button key={v} onClick={() => { setView(v); setShown(PAGE); }} className={chip(view === v)}>{label}</button>)}
        <button onClick={() => void refresh()} className={chip(false)}><RefreshCw className="mr-1 inline h-3.5 w-3.5" />Refresh{lastSync ? ` · ${lastSync}` : ""}</button>
        <button onClick={exportCsv} className={chip(false)}><Download className="mr-1 inline h-3.5 w-3.5" />CSV export</button>
        <div className="relative ml-auto w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" aria-hidden />
          <Input className="pl-9" placeholder="Search name, ZIP, ref, source, date…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search leads" />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setStatusFilter("all")} className={chip(statusFilter === "all")}>Junk: all statuses</button>
        {BOOKING_STATUSES.map((s) => <button key={s} onClick={() => setStatusFilter(s)} className={chip(statusFilter === s)}>{BOOKING_STATUS_LABELS[s]} ({leads.filter((l) => isLaborService(l.service) && effectiveBookingStatus(l) === s && l.archivedAt === 0).length})</button>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setStageFilter("all")} className={chip(stageFilter === "all")}>Maps: all stages</button>
        {STAGES.map((s) => <button key={s} onClick={() => setStageFilter(s)} className={chip(stageFilter === s)}>{STAGE_LABELS[s]} ({leads.filter((l) => !isLaborService(l.service) && toStage(l.stage) === s).length})</button>)}
      </div>
      {leads.length === 0 ? <EmptyState title="No leads yet" body="New intake and booking requests will show up here as they come in." />
        : filtered.length === 0 ? <EmptyState title="Nothing matches" body="Try a different search or view." />
        : (<>
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.slice(0, shown).map((lead) => (
              <LeadCard key={lead.id} lead={lead} links={links} movingDepositCents={movingDepositCents}
                photos={photosByLead[lead.id] ?? []} stripeConfigured={stripeConfigured} isNew={newIds.has(lead.id)}
                onPatchLocal={(id, p) => setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...p } : l)))}
                onPatch={patch} onRemove={removeLead} />
            ))}
          </div>
          {filtered.length > shown && (
            <button onClick={() => setShown((v) => v + PAGE)} className="mx-auto rounded-lg border border-slate-700 px-4 py-2 text-slate-200">
              Show more ({filtered.length - shown} remaining)
            </button>
          )}
        </>)}
      <section className="grid gap-2">
        <h2 className="text-lg font-bold">Scoreboard by source</h2>
        {scores.length === 0 ? <p className="text-sm text-slate-400">No leads yet.</p> : (
          <div className="overflow-x-auto"><table className="w-full text-left text-sm">
            <thead><tr className="text-slate-400"><th className="py-1 pr-3">Source</th><th className="pr-3">Leads</th><th className="pr-3">Quoted</th><th className="pr-3">Deposits</th><th>Collected</th></tr></thead>
            <tbody>{scores.map((s) => <tr key={s.source} className="border-t border-slate-800"><td className="py-1.5 pr-3 font-semibold">{s.source}</td><td className="pr-3">{s.leads}</td><td className="pr-3">{s.quoted}</td><td className="pr-3">{s.deposits}</td><td>{formatCents(s.collectedCents)}</td></tr>)}</tbody>
          </table></div>
        )}
      </section>
    </div>
  );
}
