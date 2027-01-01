"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, ExternalLink, Phone, Search, Trash2, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState, ErrorState } from "./states";
import { LeadPhotos } from "./lead-photos";
import { LeadPayment } from "./lead-payment";
import { LeadOrderCapture } from "./lead-order-capture";
import {
  PACKAGE_LABELS,
  SERVICE_LABELS,
  STAGES,
  STAGE_LABELS,
  isStage,
  toPackage,
  toStage,
  type LeadStage,
} from "@/lib/domain";
import { mapsBalanceDue } from "@/lib/pricing";
import { collectionFor } from "@/lib/payments";
import type { PaymentLinks } from "@/lib/settings";
import { formatCents } from "@/lib/utils";
import type { Lead } from "@/lib/db/schema";

const asStage = toStage;
const asPackage = toPackage;

function serviceLabel(value: string): string {
  return (SERVICE_LABELS as Record<string, string>)[value] ?? value;
}

export function LeadsBoard({
  initialLeads,
  links,
  movingDepositCents,
  photoIdsByLead = {},
  photoKindsByLead = {},
  stripeConfigured = false,
}: {
  initialLeads: Lead[];
  links: PaymentLinks;
  movingDepositCents: number;
  photoIdsByLead?: Record<number, number[]>;
  photoKindsByLead?: Record<number, string[]>;
  stripeConfigured?: boolean;
}) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<"all" | LeadStage>("all");
  const [onlyAwaiting, setOnlyAwaiting] = useState(false);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const awaitingCount = useMemo(
    () => leads.filter((l) => !l.approved).length,
    [leads],
  );

  const counts = useMemo(() => {
    const map = new Map<LeadStage, number>();
    for (const lead of leads) {
      const s = asStage(lead.stage);
      map.set(s, (map.get(s) ?? 0) + 1);
    }
    return map;
  }, [leads]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((lead) => {
      if (onlyAwaiting && lead.approved) return false;
      if (stageFilter !== "all" && asStage(lead.stage) !== stageFilter)
        return false;
      if (!q) return true;
      const haystack =
        `${lead.name} ${lead.business} ${lead.email} ${lead.phone} ${lead.message}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [leads, query, stageFilter, onlyAwaiting]);

  const crewJobs = filtered.filter(
    (l) => l.service === "moving" || l.service === "junk",
  );

  async function patch(
    lead: Lead,
    body: { stage?: LeadStage; depositPaid?: boolean; approved?: boolean },
  ): Promise<void> {
    setError("");
    setLeads((prev) =>
      prev.map((l) => (l.id === lead.id ? { ...l, ...body } : l)),
    );
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Update failed.");
    } catch {
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? lead : l)));
      setError("That update did not save — check your connection and try again.");
    }
  }

  async function removeLead(lead: Lead): Promise<void> {
    setError("");
    try {
      const res = await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed.");
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
      setConfirmingId(null);
    } catch {
      setError("That delete did not go through — try again.");
    }
  }

  return (
    <div className="grid gap-6">
      {error && <ErrorState message={error} />}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setStageFilter("all")}
          className={`rounded-full border px-3 py-1 text-sm ${stageFilter === "all" ? "border-cyan-400 bg-cyan-950 text-cyan-200" : "border-slate-700 text-slate-300"}`}
        >
          All ({leads.length})
        </button>
        {STAGES.map((s) => (
          <button
            key={s}
            onClick={() => setStageFilter(s)}
            className={`rounded-full border px-3 py-1 text-sm ${stageFilter === s ? "border-cyan-400 bg-cyan-950 text-cyan-200" : "border-slate-700 text-slate-300"}`}
          >
            {STAGE_LABELS[s]} ({counts.get(s) ?? 0})
          </button>
        ))}
        <button
          onClick={() => setOnlyAwaiting((v) => !v)}
          className={`rounded-full border px-3 py-1 text-sm ${onlyAwaiting ? "border-amber-400 bg-amber-950 text-amber-200" : "border-slate-700 text-slate-300"}`}
        >
          Awaiting approval ({awaitingCount})
        </button>
        <div className="relative ml-auto w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" aria-hidden />
          <Input
            className="pl-9"
            placeholder="Search name, business, phone…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search leads"
          />
        </div>
      </div>

      {leads.length === 0 ? (
        <EmptyState
          title="No leads yet"
          body="New intake and booking requests will show up here as they come in."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Nothing matches"
          body="Try a different search or pipeline stage."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((lead) => {
            const stage = asStage(lead.stage);
            const pkg = asPackage(lead.package);
            const balance = mapsBalanceDue(pkg, stage, lead.depositPaid);
            const collection = collectionFor(
              {
                service: lead.service,
                pkg,
                stage,
                depositPaid: lead.depositPaid,
                approved: lead.approved,
                movingDepositCents,
              },
              links,
            );
            return (
              <Card key={lead.id}>
                <CardContent className="grid gap-3 pt-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-bold">{lead.name}</p>
                      {lead.business && (
                        <p className="text-sm text-slate-400">{lead.business}</p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Badge variant="cyan">{serviceLabel(lead.service)}</Badge>
                      <Badge variant={stage === "live" || stage === "care" ? "cyan" : "default"}>
                        {STAGE_LABELS[stage]}
                      </Badge>
                      {!lead.approved && (
                        <Badge variant="amber">Awaiting approval</Badge>
                      )}
                      {lead.outOfArea && (
                        <Badge variant="amber">Out of area{lead.zip ? ` ${lead.zip}` : ""}</Badge>
                      )}
                    </div>
                  </div>
                  <p className="flex items-center gap-2 text-sm text-slate-400">
                    <Phone className="h-3.5 w-3.5" aria-hidden /> {lead.phone}
                    {lead.email ? ` · ${lead.email}` : ""}
                  </p>
                  {lead.message && (
                    <p className="whitespace-pre-line text-sm text-slate-300">
                      {lead.message}
                    </p>
                  )}
                  <LeadPhotos photoIds={photoIdsByLead[lead.id] ?? []} />
                  <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 text-sm">
                    <span className="text-slate-400">
                      Package:{" "}
                      <span className="text-slate-100">{PACKAGE_LABELS[pkg]}</span>
                    </span>
                    {lead.service === "moving" || lead.service === "junk" ? (
                      <span className="text-slate-400">
                        Estimate:{" "}
                        <span className="font-semibold text-cyan-300">
                          {formatCents(lead.estimateCents)}
                        </span>
                      </span>
                    ) : (
                      <span className="text-slate-400">
                        Balance due:{" "}
                        <span className="font-semibold text-cyan-300">
                          {formatCents(balance)}
                        </span>
                      </span>
                    )}
                    {lead.service !== "moving" && lead.service !== "junk" && (
                      <label className="flex items-center gap-2 text-slate-300">
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-cyan-500"
                          checked={lead.depositPaid}
                          onChange={(e) =>
                            void patch(lead, { depositPaid: e.target.checked })
                          }
                        />
                        Deposit paid
                      </label>
                    )}
                    <Select
                      aria-label={`Stage for ${lead.name}`}
                      value={stage}
                      disabled={!lead.approved}
                      title={
                        lead.approved
                          ? undefined
                          : "Approve this order before moving it forward"
                      }
                      onChange={(e) => {
                        const v = e.target.value;
                        if (isStage(v)) void patch(lead, { stage: v });
                      }}
                    >
                      {STAGES.map((s) => (
                        <option key={s} value={s}>
                          {STAGE_LABELS[s]}
                        </option>
                      ))}
                    </Select>
                  </div>
                  {!lead.approved && (
                    <button
                      onClick={() => void patch(lead, { approved: true })}
                      className="flex w-fit items-center gap-2 rounded-lg bg-amber-500 px-3 py-2 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden />
                      Approve this order
                    </button>
                  )}
                  {(lead.service === "moving" || lead.service === "junk") && (
                    <LeadOrderCapture
                      lead={lead}
                      photoKinds={photoKindsByLead[lead.id] ?? []}
                      onPatch={(id, patchFields) =>
                        setLeads((prev) =>
                          prev.map((l) =>
                            l.id === id ? { ...l, ...patchFields } : l,
                          ),
                        )
                      }
                    />
                  )}
                  {(lead.service === "moving" || lead.service === "junk") && (
                    <LeadPayment
                      lead={lead}
                      stripeConfigured={stripeConfigured}
                      onPatch={(id, patchFields) =>
                        setLeads((prev) =>
                          prev.map((l) =>
                            l.id === id ? { ...l, ...patchFields } : l,
                          ),
                        )
                      }
                    />
                  )}
                  {collection &&
                    lead.service !== "moving" &&
                    lead.service !== "junk" && (
                    <a
                      href={collection.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-fit items-center gap-2 rounded-lg bg-cyan-500 px-3 py-2 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden />
                      Collect {formatCents(collection.amountCents)} —{" "}
                      {collection.label}
                    </a>
                  )}
                  {confirmingId === lead.id ? (
                    <span className="flex items-center gap-2 text-sm">
                      <span className="text-red-300">Delete this order for good?</span>
                      <button
                        onClick={() => void removeLead(lead)}
                        className="rounded-lg bg-red-500 px-3 py-1.5 font-bold text-white transition hover:bg-red-400"
                      >
                        Yes, delete
                      </button>
                      <button
                        onClick={() => setConfirmingId(null)}
                        className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-300"
                      >
                        Keep it
                      </button>
                    </span>
                  ) : (
                    <button
                      onClick={() => setConfirmingId(lead.id)}
                      className="flex w-fit items-center gap-1.5 text-sm text-slate-500 transition hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden /> Delete order
                    </button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <section className="grid gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Truck className="h-5 w-5 text-cyan-400" aria-hidden /> Crew jobs — moving &amp; junk pickups
        </h2>
        {crewJobs.length === 0 ? (
          <EmptyState
            title="No crew jobs in this view"
            body="Booking requests from the moving and junk removal forms will appear here with their estimates."
          />
        ) : (
          <ul className="grid gap-2">
            {crewJobs.map((job) => (
              <li
                key={job.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-4 py-3 text-sm"
              >
                <span className="font-semibold">{job.name}</span>
                <Badge>{serviceLabel(job.service)}</Badge>
                <span className="text-slate-400">{job.phone}</span>
                <span className="font-semibold text-cyan-300">
                  {formatCents(job.estimateCents)}
                </span>
                <Badge>{STAGE_LABELS[asStage(job.stage)]}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
