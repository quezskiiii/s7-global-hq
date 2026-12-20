"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState } from "./states";
import { SERVICE_LABELS, isService, packageForService, type LeadService } from "@/lib/domain";
import { collectionFor } from "@/lib/payments";
import {
  AUTHORIZATION_LABEL,
  THIRD_PARTY_DISCLOSURE,
  isMapsService,
} from "@/lib/disclosure";
import { MAPS_PRICES } from "@/lib/pricing";
import type { PaymentLinks } from "@/lib/settings";
import { cn, formatCents } from "@/lib/utils";

type Status = "idle" | "submitting" | "success" | "error";

const SERVICE_INCLUDES: Record<LeadService, string> = {
  "maps-full":
    "What's included: your Google Business Profile claimed, built, and verified, plus a matching Apple Maps listing — categories, services, photos, and hours done for you, set up remotely. $125 to start, $125 when your listing is live.",
  "maps-basic":
    "What's included: your core listing claimed and corrected on Google and Apple Maps — right name, pin, hours, and contact route. The $150 is due only when your listing goes live.",
  "maps-care":
    "What's included: everything in one plan — monthly listing updates, review replies, photo refreshes, monthly Google posts, Q&A seeding, listing protection, and priority changes. Month-to-month — cancel anytime.",
  moving:
    "What's included: owner-operated labor for loading, unloading, and in-home moves — furniture, appliances, storage units. Helper/crew subject to availability and job approval. You provide the truck; the $50 deposit is due only after you accept your final quote and is credited toward your total.",
  junk: "What's included: we lift, load, and haul it away — furniture, appliances, mattresses, and cleanouts. Flat quotes from $125; disposal confirmed in your final quote. The $50 deposit is due only after you accept that quote.",
  delivery:
    "What's included: pickup and drop-off across Metro Atlanta, priced by distance, items, and requirements. You get a custom quote first — nothing is charged until you approve it.",
};

export function LeadForm({
  links,
  movingDepositCents,
  initialService = "maps-full",
}: {
  links: PaymentLinks;
  movingDepositCents: number;
  initialService?: LeadService;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string>("");
  const [service, setService] = useState<LeadService>(initialService);
  const [submittedService, setSubmittedService] =
    useState<LeadService>(initialService);

  async function onSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setStatus("submitting");
    const data = new FormData(e.currentTarget);
    const payload = {
      kind: "intake",
      name: String(data.get("name") ?? ""),
      business: String(data.get("business") ?? ""),
      phone: String(data.get("phone") ?? ""),
      email: String(data.get("email") ?? ""),
      service: String(data.get("service") ?? "maps-full") as LeadService,
      message: String(data.get("message") ?? ""),
      authorized: data.get("authorized") === "on",
    };
    setSubmittedService(payload.service);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body: unknown = await res.json();
      if (!res.ok) {
        const msg =
          typeof body === "object" && body !== null && "error" in body
            ? String((body as { error: unknown }).error)
            : "Something went wrong. Please try again.";
        throw new Error(msg);
      }
      setStatus("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "success") {
    const collection = collectionFor(
      {
        service: submittedService,
        pkg: packageForService(submittedService),
        stage: "lead",
        depositPaid: false,
        movingDepositCents,
      },
      links,
    );
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-cyan-800 bg-cyan-950/40 p-8 text-center">
        <CheckCircle2 className="h-10 w-10 text-cyan-400" aria-hidden />
        <p className="text-lg font-bold">Request received!</p>
        <p className="max-w-md text-sm text-slate-300">
          Thanks — Marquez will reach out shortly to confirm the details and
          next steps. The owner reviews requests during business hours, and your
          request is already in the dashboard.
        </p>
        {submittedService === "maps-basic" && (
          <p className="max-w-md text-sm text-slate-300">
            Your {formatCents(MAPS_PRICES.basicTotal)} is due only when your
            listing goes live — nothing to pay today.
          </p>
        )}
        {collection && submittedService !== "maps-basic" && (
          <a
            href={collection.url}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ size: "lg" }))}
          >
            <ExternalLink className="h-4 w-4" aria-hidden />
            {submittedService === "maps-care"
              ? `${collection.label} — ${formatCents(collection.amountCents)}/mo`
              : `Pay your ${formatCents(collection.amountCents)} ${collection.label.toLowerCase()} now`}
          </a>
        )}
        <Button variant="outline" onClick={() => setStatus("idle")}>
          Send another request
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      {status === "error" && <ErrorState message={error} />}
      <div className="grid gap-2">
        <Label htmlFor="lf-name">Your name *</Label>
        <Input id="lf-name" name="name" required autoComplete="name" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="lf-business">Business name</Label>
        <Input id="lf-business" name="business" autoComplete="organization" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="lf-phone">Phone *</Label>
          <Input id="lf-phone" name="phone" type="tel" required autoComplete="tel" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="lf-email">Email *</Label>
          <Input id="lf-email" name="email" type="email" required autoComplete="email" />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="lf-service">Service *</Label>
        <Select
          id="lf-service"
          name="service"
          defaultValue={initialService}
          onChange={(e) => {
            if (isService(e.target.value)) setService(e.target.value);
          }}
        >
          {Object.entries(SERVICE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <p className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-300">
          {SERVICE_INCLUDES[service]}
        </p>
        {(service === "moving" || service === "junk") && (
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-cyan-900 bg-cyan-950/40 p-3">
            <p className="text-sm text-slate-300">
              {service === "junk" ? "Junk pickups" : "Moves"} get an instant
              estimate on the booking form — crew size, date, and price up
              front.
            </p>
            <Link
              href={service === "junk" ? "/book?service=junk" : "/book"}
              className={cn(buttonVariants({ size: "sm" }))}
            >
              Go to booking <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        )}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="lf-message">Anything we should know?</Label>
        <Textarea
          id="lf-message"
          name="message"
          placeholder="Tell us about your shop, your current listing, or your move…"
        />
      </div>
      {isMapsService(service) && (
        <div className="grid gap-3 rounded-lg border border-slate-800 bg-slate-900/60 p-3">
          <p className="text-xs leading-relaxed text-slate-400">
            {THIRD_PARTY_DISCLOSURE}
          </p>
          <label
            htmlFor="lf-authorized"
            className="flex items-start gap-2.5 text-sm text-slate-200"
          >
            <input
              id="lf-authorized"
              name="authorized"
              type="checkbox"
              required
              className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-400"
            />
            <span>{AUTHORIZATION_LABEL} *</span>
          </label>
        </div>
      )}
      <Button type="submit" size="lg" disabled={status === "submitting"}>
        {status === "submitting" ? "Sending…" : "Send my request"}
      </Button>
    </form>
  );
}
