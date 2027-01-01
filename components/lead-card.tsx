"use client";

import { useState } from "react";
import { Archive, CheckCircle2, Copy, ExternalLink, Mail, MessageSquare, Phone, Trash2, Undo2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { LeadPhotos, type LeadPhotoRef } from "./lead-photos";
import { LeadPayment } from "./lead-payment";
import { LeadAutomation } from "./lead-automation";
import { LeadOrderCapture } from "./lead-order-capture";
import { BOOKING_STATUS_LABELS, PACKAGE_LABELS, SERVICE_LABELS, STAGES, STAGE_LABELS, isLaborService, isStage, orderRef, toPackage, toStage, todayEastern, type LeadStage } from "@/lib/domain";
import { mapsBalanceDue } from "@/lib/pricing";
import { collectionFor } from "@/lib/payments";
import { effectiveBookingStatus } from "@/lib/quote";
import { followUpDue } from "@/lib/dashboard";
import type { PaymentLinks } from "@/lib/settings";
import { formatCents } from "@/lib/utils";
import type { Lead } from "@/lib/db/schema";

export function LeadCard({ lead, links, movingDepositCents, photos, stripeConfigured, isNew, onPatchLocal, onPatch, onRemove }: {
  lead: Lead; links: PaymentLinks; movingDepositCents: number; photos: LeadPhotoRef[];
  stripeConfigured: boolean; isNew: boolean;
  onPatchLocal: (id: number, patch: Partial<Lead>) => void;
  onPatch: (lead: Lead, body: Record<string, unknown>) => Promise<void>;
  onRemove: (lead: Lead) => Promise<void>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState("");
  const [copied, setCopied] = useState("");
  const stage = toStage(lead.stage);
  const pkg = toPackage(lead.package);
  const labor = isLaborService(lead.service);
  const status = effectiveBookingStatus(lead);
  const today = todayEastern();
  const collection = collectionFor({ service: lead.service, pkg, stage, depositPaid: lead.depositPaid, approved: lead.approved, movingDepositCents }, links);
  const copy = async (label: string, value: string) => { await navigator.clipboard.writeText(value).catch(() => undefined); setCopied(label); };

  return (
    <Card className={isNew ? "border-cyan-400" : undefined}>
      <CardContent className="grid gap-3 pt-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-bold">{lead.name} <span className="text-xs text-slate-500">{orderRef(lead.id)}</span></p>
            {lead.business && <p className="text-sm text-slate-400">{lead.business}</p>}
          </div>
          <div className="flex flex-wrap gap-1">
            {isNew && <Badge variant="cyan">New</Badge>}
            <Badge variant="cyan">{(SERVICE_LABELS as Record<string, string>)[lead.service] ?? lead.service}</Badge>
            {labor
              ? <Badge variant={status === "COMPLETED" ? "cyan" : "amber"}>{BOOKING_STATUS_LABELS[status]}</Badge>
              : <Badge>{STAGE_LABELS[stage]}</Badge>}
            {!lead.approved && <Badge variant="amber">Awaiting approval</Badge>}
            {lead.archivedAt > 0 && <Badge>Archived{lead.archiveReason ? `: ${lead.archiveReason}` : ""}</Badge>}
            {followUpDue(lead) && <Badge variant="amber">Follow-up due</Badge>}
            {lead.outOfArea && <Badge variant="amber">Out of area{lead.zip ? ` ${lead.zip}` : ""}</Badge>}
          </div>
        </div>
        {lead.scheduledDate && (
          <p className="text-sm font-semibold text-slate-200">
            {lead.scheduledDate === today ? "Today" : lead.scheduledDate}{lead.timeWindow ? ` · ${lead.timeWindow}` : ""}
            {lead.pickupAddress ? ` · ${lead.pickupAddress}` : ""}{lead.zip ? ` ${lead.zip}` : ""}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {lead.phone && (<>
            <a href={`tel:${lead.phone}`} className="flex items-center gap-1 text-cyan-300"><Phone className="h-3.5 w-3.5" />{lead.phone}</a>
            <a href={`sms:${lead.phone}`} aria-label="Text customer" className="text-slate-300"><MessageSquare className="h-4 w-4" /></a>
            <button type="button" aria-label="Copy phone" onClick={() => void copy("phone", lead.phone)} className="text-slate-400"><Copy className="h-4 w-4" /></button>
          </>)}
          {lead.email && (<>
            <a href={`mailto:${lead.email}`} className="flex items-center gap-1 text-cyan-300"><Mail className="h-3.5 w-3.5" />{lead.email}</a>
            <button type="button" aria-label="Copy email" onClick={() => void copy("email", lead.email)} className="text-slate-400"><Copy className="h-4 w-4" /></button>
          </>)}
          {copied && <span className="text-xs text-emerald-300">{copied} copied</span>}
        </div>
        {lead.message && <p className="whitespace-pre-line text-sm text-slate-300">{lead.message}</p>}
        <LeadPhotos photos={photos} />
        <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 text-sm">
          <span className="text-slate-400">Package: <span className="text-slate-100">{PACKAGE_LABELS[pkg]}</span></span>
          {labor
            ? <span className="text-slate-400">Estimate: <span className="font-semibold text-cyan-300">{formatCents(lead.estimateCents)}</span></span>
            : <span className="text-slate-400">Balance due: <span className="font-semibold text-cyan-300">{formatCents(mapsBalanceDue(pkg, stage, lead.depositPaid))}</span></span>}
          {!labor && (
            <label className="flex items-center gap-2 text-slate-300">
              <input type="checkbox" className="h-4 w-4 accent-cyan-500" checked={lead.depositPaid} onChange={(e) => void onPatch(lead, { depositPaid: e.target.checked })} /> Deposit paid
            </label>
          )}
          {!labor && (
            <Select aria-label={`Stage for ${lead.name}`} value={stage} disabled={!lead.approved} onChange={(e) => { if (isStage(e.target.value)) void onPatch(lead, { stage: e.target.value as LeadStage }); }}>
              {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}
            </Select>
          )}
        </div>
        {!lead.approved && lead.archivedAt === 0 && (
          <button onClick={() => void onPatch(lead, { approved: true })} className="flex w-fit items-center gap-2 rounded-lg bg-amber-500 px-3 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400">
            <CheckCircle2 className="h-4 w-4" /> Approve this order
          </button>
        )}
        {labor && <LeadOrderCapture lead={lead} photoKinds={[...new Set(photos.map((p) => p.kind))]} onPatch={onPatchLocal} />}
        {labor && <LeadAutomation lead={lead} />}
        {labor && <LeadPayment lead={lead} stripeConfigured={stripeConfigured} onPatch={onPatchLocal} />}
        {collection && !labor && (
          <a href={collection.url} target="_blank" rel="noreferrer" className="flex w-fit items-center gap-2 rounded-lg bg-cyan-500 px-3 py-2 text-sm font-bold text-slate-950 hover:bg-cyan-400">
            <ExternalLink className="h-4 w-4" /> Collect {formatCents(collection.amountCents)} — {collection.label}
          </a>
        )}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3 text-sm">
          {lead.archivedAt > 0 ? (
            <button onClick={() => void onPatch(lead, { archived: false, archiveReason: "" })} className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200"><Undo2 className="h-4 w-4" /> Restore (undo archive)</button>
          ) : (<>
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Decline reason (optional)" aria-label="Decline reason" className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-slate-200" />
            <button onClick={() => void onPatch(lead, { archived: true, archiveReason: reason || "Declined" })} className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200"><Archive className="h-4 w-4" /> Decline / archive</button>
          </>)}
          {confirming ? (<>
            <span className="text-red-300">Delete for good?</span>
            <button onClick={() => void onRemove(lead)} className="rounded-lg bg-red-500 px-3 py-1.5 font-bold text-white">Yes, delete</button>
            <button onClick={() => setConfirming(false)} className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-300">Keep it</button>
          </>) : (
            <button onClick={() => setConfirming(true)} className="flex items-center gap-1.5 text-slate-500 hover:text-red-300"><Trash2 className="h-4 w-4" /> Delete</button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
