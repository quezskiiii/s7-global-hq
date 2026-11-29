"use client";

import { useMemo, useState, type FormEvent } from "react";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState } from "./states";
import { movingQuote, type CrewSize, type MovingRates } from "@/lib/pricing";
import { cn, formatCents } from "@/lib/utils";

type Status = "idle" | "submitting" | "success" | "error";

export function BookingForm({
  rates,
  payMovingUrl,
}: {
  rates: MovingRates;
  payMovingUrl: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string>("");
  const [crew, setCrew] = useState<CrewSize>(2);
  const [hours, setHours] = useState<string>("3");

  const parsedHours = Number.parseFloat(hours);
  const quote = useMemo(() => {
    try {
      return movingQuote(crew, parsedHours, rates);
    } catch {
      return null;
    }
  }, [crew, parsedHours, rates]);

  async function onSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setStatus("submitting");
    const data = new FormData(e.currentTarget);
    const payload = {
      kind: "booking",
      name: String(data.get("name") ?? ""),
      phone: String(data.get("phone") ?? ""),
      email: String(data.get("email") ?? ""),
      date: String(data.get("date") ?? ""),
      crew,
      hours: parsedHours,
      addresses: String(data.get("addresses") ?? ""),
      message: String(data.get("message") ?? ""),
    };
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
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-lime-800 bg-lime-950/40 p-8 text-center">
        <CheckCircle2 className="h-10 w-10 text-lime-400" aria-hidden />
        <p className="text-lg font-bold">Booking request received!</p>
        <p className="max-w-md text-sm text-slate-300">
          This is a request, not a confirmed reservation — Marquez reviews it
          in the owner dashboard and confirms the crew, the time, and the{" "}
          {formatCents(rates.depositCents)} booking deposit. Watch your
          account for the approval and status.
        </p>
        {payMovingUrl.trim() !== "" && (
          <a
            href={payMovingUrl}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ size: "lg" }))}
          >
            <ExternalLink className="h-4 w-4" aria-hidden />
            Pay your {formatCents(rates.depositCents)} booking deposit now
          </a>
        )}
        <Button variant="outline" onClick={() => setStatus("idle")}>
          Make another request
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      {status === "error" && <ErrorState message={error} />}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="grid gap-2">
          <Label htmlFor="bf-name">Your name *</Label>
          <Input id="bf-name" name="name" required autoComplete="name" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bf-phone">Phone *</Label>
          <Input id="bf-phone" name="phone" type="tel" required autoComplete="tel" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bf-email">Email *</Label>
          <Input id="bf-email" name="email" type="email" required autoComplete="email" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="grid gap-2">
          <Label htmlFor="bf-date">Move date *</Label>
          <Input id="bf-date" name="date" type="date" required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bf-crew">Crew size *</Label>
          <Select
            id="bf-crew"
            value={String(crew)}
            onChange={(e) => {
              const v = Number(e.target.value);
              setCrew(v === 1 || v === 3 ? v : 2);
            }}
          >
            <option value="1">1 mover — {formatCents(rates.rate1Cents)}/hr</option>
            <option value="2">2 movers — {formatCents(rates.rate2Cents)}/hr</option>
            <option value="3">3 movers — {formatCents(rates.rate3Cents)}/hr</option>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bf-hours">Estimated hours *</Label>
          <Input
            id="bf-hours"
            type="number"
            min="0.5"
            step="0.5"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            required
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="bf-addresses">Addresses / what we&apos;re moving *</Label>
        <Textarea
          id="bf-addresses"
          name="addresses"
          required
          placeholder="Pickup address, drop-off address, stairs/elevator, big items…"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="bf-message">Anything else?</Label>
        <Textarea id="bf-message" name="message" />
      </div>
      {quote && (
        <p className="rounded-lg bg-slate-950 p-3 text-sm text-slate-300">
          Estimated labor:{" "}
          <span className="font-bold text-lime-300">{formatCents(quote.totalCents)}</span>{" "}
          — {formatCents(quote.depositCents)} deposit to book,{" "}
          {formatCents(quote.dueDayOfCents)} due on move day. Labor only; you
          provide the truck.
        </p>
      )}
      <Button type="submit" size="lg" disabled={status === "submitting" || !quote}>
        {status === "submitting" ? "Sending…" : "Request my crew"}
      </Button>
    </form>
  );
}
