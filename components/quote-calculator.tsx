"use client";

import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { movingQuote, type CrewSize, type MovingRates } from "@/lib/pricing";
import { formatCents } from "@/lib/utils";

export function QuoteCalculator({ rates }: { rates: MovingRates }) {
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-lime-400" aria-hidden />
          Moving quote calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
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
              <option value="1">1 mover — {formatCents(rates.rate1Cents)}/hr</option>
              <option value="2">2 movers — {formatCents(rates.rate2Cents)}/hr</option>
              <option value="3">3 movers — {formatCents(rates.rate3Cents)}/hr</option>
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
          </div>
        </div>
        {quote ? (
          <div className="rounded-lg bg-slate-950 p-4 text-sm">
            <div className="flex justify-between py-1">
              <span className="text-slate-400">
                Labor ({crew} {crew === 1 ? "mover" : "movers"} × {parsedHours} hrs)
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
              <span className="text-slate-400">Due on move day</span>
              <span className="font-bold text-lime-300">
                {formatCents(quote.dueDayOfCents)}
              </span>
            </div>
            <p className="pt-2 text-xs text-slate-500">
              Estimate only — final labor is billed on actual time. Labor only:
              you provide the truck.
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
