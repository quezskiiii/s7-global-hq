"use client";
import { useState } from "react";
import { dueActions, disposalForZip, invoiceText, jobIcs, templateFor, truckHelperChecklist, MISSED_CALL_NOTE, type TemplateKind } from "@/lib/automation";
import { orderRef } from "@/lib/domain";
import type { Lead } from "@/lib/db/schema";

const btn = "rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200 hover:border-cyan-500";
export function LeadAutomation({ lead }: { lead: Lead }) {
  const [msg, setMsg] = useState("");
  const due = dueActions(lead);
  const copy = async (text: string, label: string) => { await navigator.clipboard.writeText(text).catch(() => undefined); setMsg(`${label} copied — review before sending`); };
  const sms = (kind: TemplateKind) => `sms:${lead.phone}?&body=${encodeURIComponent(templateFor(kind, lead))}`;
  const mail = (kind: TemplateKind) => `mailto:${lead.email}?subject=${encodeURIComponent(`S7 Global Solutions ${orderRef(lead.id)}`)}&body=${encodeURIComponent(templateFor(kind, lead))}`;
  const download = (name: string, text: string, type: string) => {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a"); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
  };
  return (
    <details className="border-t border-slate-800 pt-3 text-sm">
      <summary className="cursor-pointer font-semibold text-slate-200">
        Automation drafts{due.length ? ` — ${due.length} due` : ""} <span className="font-normal text-slate-500">(nothing auto-sends)</span>
      </summary>
      <div className="mt-2 grid gap-2">
        {due.length > 0 && <p className="text-amber-300">Due: {due.map((d) => d.label).join(" · ")}</p>}
        <div className="flex flex-wrap gap-1.5">
          {(["auto-reply","quote","day2","day5","deposit-reminder","job-reminder","on-my-way","review","referral","repeat","missed-call"] as TemplateKind[]).map((k) => (
            <span key={k} className="flex gap-1">
              <button type="button" className={btn} onClick={() => void copy(templateFor(k, lead), k)}>{k}</button>
              {lead.phone && <a className={btn} href={sms(k)}>text</a>}
              {lead.email && <a className={btn} href={mail(k)}>email</a>}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className={btn} onClick={() => void copy(invoiceText(lead), "Invoice")}>Copy invoice/receipt</button>
          {lead.email && <a className={btn} href={`mailto:${lead.email}?subject=${encodeURIComponent(`S7 invoice ${orderRef(lead.id)}`)}&body=${encodeURIComponent(invoiceText(lead))}`}>Email invoice</a>}
          <button type="button" className={btn} onClick={() => download(`${orderRef(lead.id)}.ics`, jobIcs(lead), "text/calendar")}>Calendar .ics</button>
          <button type="button" className={btn} onClick={() => void copy(truckHelperChecklist(lead).join("\n"), "Checklist")}>Truck/helper checklist</button>
        </div>
        <p className="text-slate-400">Disposal by ZIP: {disposalForZip(lead.zip)} · Source: {lead.referralSource || "unknown — ask customer"}</p>
        <p className="text-slate-500">{MISSED_CALL_NOTE}</p>
        {msg && <p className="text-emerald-300">{msg}</p>}
      </div>
    </details>
  );
}
