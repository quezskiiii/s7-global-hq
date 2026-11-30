"use client";

import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  JUNK_MIN_HOURS,
  junkQuote,
  movingQuote,
  type CrewSize,
  type MovingRates,
} from "@/lib/pricing";
import { formatCents } from "@/lib/utils";

type CalcService = "moving" | "junk";

export function QuoteCalculator({ rates }: { rates: MovingRates }) {
  const [service, setService] = useState<CalcService>("moving");
  const [crew, setCrew] = useState<CrewSize>(2);
  const [hours, setHours] = useState<string>("3");

  const junk = service === "junk";
  const parsedHours = Number.parseFloat(hours);
  const quote = useMemo(() => {
    try {
      return junk
        ? junkQuote(crew, parsedHours, rates)
        : movingQuote(crew, parsedHours, rates);
    } catch {
      return null;
    }
  }, [crew, parsedHours, rates, junk]);
  const billedHours = junk ? Math.max(JUNK_MIN_HOURS, parsedHours) : parsedHours;
  const crewWord = crew === 1 ? (junk ? "person" : "mover") : junk ? "people" : "movers";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-lime-400" aria-hidden />
          Crew quote calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { value: "moving", label: "Moving labor" },
              { value: "junk", label: "Junk removal" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setService(opt.value)}
              className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                service === opt.value
                  ? "border-lime-400 bg-lime-950 text-lime-200"
                  : "border-slate-700 text-slate-300 hover:border-slate-500"
              }`}
              aria-pressed={service === opt.value}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="qc-crew">Crew size</Label>
            <Select
              id="qc-crew"
              value={String(crew)}
              onChange={(e) => {
                const v = Number(e.target.value);
                setCrew(v === 1 || v === 3 ? v : 2);
              }}
            >
              <option value="1">1 {junk ? "person" : "mover"} — {formatCents(rates.rate1Cents)}/hr</option>
              <option value="2">2 {junk ? "people" : "movers"} — {formatCents(rates.rate2Cents)}/hr</option>
              <option value="3">3 {junk ? "people" : "movers"} — {formatCents(rates.rate3Cents)}/hr</option>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="qc-hours">Estimated hours</Label>
            <Input
              id="qc-hours"
              type="number"
              min="0.5"
              step="0.5"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
            />
            {junk && (
              <p className="text-xs text-slate-500">2-hour minimum on junk removal.</p>
            )}
          </div>
        </div>
        {quote ? (
          <div className="rounded-lg bg-slate-950 p-4 text-sm">
            <div className="flex justify-between py-1">
              <span className="text-slate-400">
                Labor ({crew} {crewWord} × {billedHours} hrs)
              </span>
              <span className="font-semibold">{formatCents(quote.laborCents)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Booking deposit (due to book)</span>
              <span className="font-semibold text-cyan-300">
                {formatCents(quote.depositCents)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-800 py-1 pt-2">
              <span className="text-slate-400">
                {junk ? "Due on pickup day" : "Due on move day"}
              </span>
              <span className="font-bold text-lime-300">
                {formatCents(quote.dueDayOfCents)}
              </span>
            </div>
            <p className="pt-2 text-xs text-slate-500">
              {junk
                ? "Estimate only — final labor is billed on actual time. Disposal/dump fees are not included; they're confirmed with you before work starts."
                : "Estimate only — final labor is billed on actual time. Labor only: you provide the truck."}
            </p>
          </div>
        ) : (
          <p className="text-sm text-amber-300">
            Enter a valid number of hours to see your estimate.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
