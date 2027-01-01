"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { missingCaptureFields, orderCaptureCount } from "@/lib/order-capture";
import { profitSplit } from "@/lib/pricing";
import { formatCents } from "@/lib/utils";
import type { Lead } from "@/lib/db/schema";

function dollars(cents: number): string {
  return cents > 0 ? String(cents / 100) : "";
}
function toCents(v: string): number {
  const n = Number.parseFloat(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : 0;
}

/** Owner 30-point order capture: customer facts + job/money closeout. */
export function LeadOrderCapture({
  lead,
  photoKinds = [],
  onPatch,
}: {
  lead: Lead;
  photoKinds?: string[];
  onPatch: (id: number, patch: Partial<Lead>) => void;
}) {
  const [disposalSite, setDisposalSite] = useState(lead.disposalSite);
  const [disposalFee, setDisposalFee] = useState(dollars(lead.disposalFeeCents));
  const [truckHelper, setTruckHelper] = useState(lead.truckHelper);
  const [beforeNote, setBeforeNote] = useState(lead.beforePhotosNote);
  const [afterNote, setAfterNote] = useState(lead.afterPhotosNote);
  const [collected, setCollected] = useState(dollars(lead.actualCollectedCents));
  const [split, setSplit] = useState(lead.profitSplitNote);
  const [helperPaid, setHelperPaid] = useState(dollars(lead.helperPaidCents));
  const [helperHours, setHelperHours] = useState(lead.helperHours);
  const [followUp, setFollowUp] = useState(lead.followUpDate);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const count = orderCaptureCount(lead, photoKinds);
  const missing = missingCaptureFields(lead, photoKinds);
  const splitCalc = profitSplit({ collectedCents: toCents(collected), disposalFeeCents: toCents(disposalFee), helperPaidCents: toCents(helperPaid) });

  async function save(extra: Record<string, unknown> = {}): Promise<void> {
    setBusy(true);
    setMsg("");
    const body = {
      disposalSite,
      disposalFeeCents: toCents(disposalFee),
      truckHelper,
      beforePhotosNote: beforeNote,
      afterPhotosNote: afterNote,
      actualCollectedCents: toCents(collected),
      profitSplitNote: split,
      helperPaidCents: toCents(helperPaid),
      helperHours,
      followUpDate: followUp,
      ...extra,
    };
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("save");
      onPatch(lead.id, {
        disposalSite,
        disposalFeeCents: body.disposalFeeCents,
        truckHelper,
        beforePhotosNote: beforeNote,
        afterPhotosNote: afterNote,
        actualCollectedCents: body.actualCollectedCents,
        profitSplitNote: split,
        helperPaidCents: body.helperPaidCents,
        helperHours,
        followUpDate: followUp,
        ...(extra.reviewAskSent === true ? { reviewAskSentAt: Date.now() } : {}),
        ...(extra.reviewAskSent === false ? { reviewAskSentAt: 0 } : {}),
        ...(extra.invoiceSent === true ? { invoiceSentAt: Date.now() } : {}),
        ...(extra.invoiceSent === false ? { invoiceSentAt: 0 } : {}),
      });
      setMsg("Saved.");
    } catch {
      setMsg("Did not save — try again.");
    } finally {
      setBusy(false);
    }
  }

  async function upload(kind: "before" | "after", file: File): Promise<void> {
    setBusy(true);
    setMsg("");
    try {
      const form = new FormData();
      form.append("photo", file, file.name);
      const res = await fetch(`/api/leads/${lead.id}/photos?kind=${kind}`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) throw new Error("upload");
      setMsg(`${kind} photo uploaded — refresh to view.`);
    } catch {
      setMsg("Photo upload failed (JPG/PNG/WEBP, small file).");
    } finally {
      setBusy(false);
    }
  }

  const allFacts: Array<[string, string]> = [
    ["Address/ZIP", `${lead.pickupAddress} ${lead.zip}`.trim()],
    ["Date/window", `${lead.scheduledDate} ${lead.timeWindow}`.trim()],
    ["Items", lead.items],
    ["Heavy", lead.heavyItems],
    ["Load", lead.loadSize],
    ["Stairs/access", lead.stairsAccess],
    ["Parking/gate", lead.parkingGate],
    ["Best contact", lead.bestContact],
    ["On site", `${lead.onSitePerson} ${lead.onSitePhone}`.trim()],
    ["Hazardous", lead.hazardousItems],
    ["Donate/trash", lead.donateVsTrash],
    ["Pets", lead.pets],
    ["Backup date", lead.backupDate],
    ["Heard via", lead.referralSource],
  ];
  const facts = allFacts.filter(([, v]) => v.trim() !== "");

  return (
    <details className="grid gap-3 border-t border-slate-800 pt-3 text-sm">
      <summary className="cursor-pointer font-semibold text-slate-200">
        Order capture {count}/30
      </summary>
      {missing.length > 0 ? (
        <p className="text-slate-400">Missing: {missing.map((m) => (
          <span key={m} className="mr-1 inline-block rounded-full border border-amber-800 px-2 py-0.5 text-xs text-amber-200">{m}</span>
        ))}</p>
      ) : <p className="text-emerald-300">All 30 captured.</p>}
      {facts.length > 0 && (
        <dl className="grid gap-1 text-slate-400">
          {facts.map(([k, v]) => (
            <span key={k}>
              {k}: <span className="text-slate-100">{v}</span>
            </span>
          ))}
        </dl>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="grid gap-1 text-slate-400">Disposal site
          <Input value={disposalSite} onChange={(e) => setDisposalSite(e.target.value)} aria-label="Disposal site" /></label>
        <label className="grid gap-1 text-slate-400">Disposal fee $
          <Input inputMode="decimal" value={disposalFee} onChange={(e) => setDisposalFee(e.target.value)} aria-label="Disposal fee" /></label>
        <label className="grid gap-1 text-slate-400">Truck / helper
          <Input value={truckHelper} onChange={(e) => setTruckHelper(e.target.value)} placeholder="U-Haul 15ft + helper name" aria-label="Truck helper" /></label>
        <label className="grid gap-1 text-slate-400">Follow-up date
          <Input type="date" value={followUp} onChange={(e) => setFollowUp(e.target.value)} aria-label="Follow-up date" /></label>
        <label className="grid gap-1 text-slate-400">Before photos note
          <Input value={beforeNote} onChange={(e) => setBeforeNote(e.target.value)} aria-label="Before photos note" /></label>
        <label className="grid gap-1 text-slate-400">After photos note
          <Input value={afterNote} onChange={(e) => setAfterNote(e.target.value)} aria-label="After photos note" /></label>
        <label className="grid gap-1 text-slate-400">Actual collected $
          <Input inputMode="decimal" value={collected} onChange={(e) => setCollected(e.target.value)} aria-label="Actual collected" /></label>
        <label className="grid gap-1 text-slate-400">Profit split (70/20/10)
          <Input value={split} onChange={(e) => setSplit(e.target.value)} placeholder="$X / $Y / $Z after costs" aria-label="Profit split" /></label>
        <label className="grid gap-1 text-slate-400">Helper paid $
          <Input inputMode="decimal" value={helperPaid} onChange={(e) => setHelperPaid(e.target.value)} aria-label="Helper paid" /></label>
        <label className="grid gap-1 text-slate-400">Helper hours
          <Input value={helperHours} onChange={(e) => setHelperHours(e.target.value)} aria-label="Helper hours" /></label>
      </div>
      {toCents(collected) > 0 && (
        <p className="text-slate-300">
          Profit after disposal + helper: {formatCents(splitCalc.profitCents)} ·
          70/20/10 = {formatCents(splitCalc.ownerCents)} / {formatCents(splitCalc.reserveCents)} / {formatCents(splitCalc.taxCents)}
          <button type="button" className="ml-2 underline text-cyan-300" onClick={() => setSplit(`${formatCents(splitCalc.ownerCents)} / ${formatCents(splitCalc.reserveCents)} / ${formatCents(splitCalc.taxCents)} after costs`)}>
            Use in split note
          </button>
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button disabled={busy} onClick={() => void save()} className="rounded-lg bg-cyan-500 px-3 py-2 font-bold text-slate-950 disabled:opacity-50">
          Save capture
        </button>
        <label className="flex items-center gap-2 text-slate-300">
          <input type="checkbox" className="h-4 w-4 accent-cyan-500" checked={lead.invoiceSentAt > 0}
            onChange={(e) => void save({ invoiceSent: e.target.checked })} />
          Invoice/receipt sent
        </label>
        <label className="flex items-center gap-2 text-slate-300">
          <input type="checkbox" className="h-4 w-4 accent-cyan-500" checked={lead.reviewAskSentAt > 0}
            onChange={(e) => void save({ reviewAskSent: e.target.checked })} />
          Review ask sent
        </label>
        <a
          href={`sms:${lead.phone}?&body=${encodeURIComponent("Thanks for choosing S7 Global Solutions! A quick review helps us a lot — reply here with how we did, or leave one on Google/Facebook. Thank you!")}`}
          onClick={() => void save({ reviewAskSent: true })}
          className="rounded-lg border border-slate-700 px-3 py-2 text-slate-200"
        >
          Send review text
        </a>
        {(["before", "after"] as const).map((kind) => (
          <label key={kind} className="cursor-pointer rounded-lg border border-slate-700 px-3 py-2 text-slate-200">
            Upload {kind} photo
            <input type="file" accept="image/*" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(kind, f); }} />
          </label>
        ))}
      </div>
      {msg && <p className="text-slate-300">{msg}</p>}
    </details>
  );
}
