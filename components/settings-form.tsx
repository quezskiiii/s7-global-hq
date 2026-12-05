"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ErrorState } from "./states";
import type { BusinessSettings } from "@/lib/settings";

function dollars(cents: number): string {
  return (cents / 100).toString();
}

function toCents(value: string): number {
  const n = Number.parseFloat(value);
  if (!Number.isFinite(n) || n < 0) throw new Error("Rates must be valid amounts.");
  return Math.round(n * 100);
}

export function SettingsForm({ initial }: { initial: BusinessSettings }) {
  const [phone, setPhone] = useState(initial.businessPhone);
  const [rate1, setRate1] = useState(dollars(initial.rate1Cents));
  const [rate2, setRate2] = useState(dollars(initial.rate2Cents));
  const [rate3, setRate3] = useState(dollars(initial.rate3Cents));
  const [deposit, setDeposit] = useState(dollars(initial.depositCents));
  const [payDepositUrl, setPayDepositUrl] = useState(initial.payDepositUrl);
  const [payBalanceUrl, setPayBalanceUrl] = useState(initial.payBalanceUrl);
  const [payBasicUrl, setPayBasicUrl] = useState(initial.payBasicUrl);
  const [payCareUrl, setPayCareUrl] = useState(initial.payCareUrl);
  const [payMovingUrl, setPayMovingUrl] = useState(initial.payMovingUrl);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const payload = {
        businessPhone: phone,
        rate1Cents: toCents(rate1),
        rate2Cents: toCents(rate2),
        rate3Cents: toCents(rate3),
        depositCents: toCents(deposit),
        payDepositUrl: payDepositUrl.trim(),
        payBalanceUrl: payBalanceUrl.trim(),
        payBasicUrl: payBasicUrl.trim(),
        payCareUrl: payCareUrl.trim(),
        payMovingUrl: payMovingUrl.trim(),
      };
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Could not save settings.");
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-xl gap-4">
      {error && <ErrorState message={error} />}
      {saved && (
        <p className="flex items-center gap-2 rounded-lg border border-cyan-800 bg-cyan-950/40 p-3 text-sm text-cyan-200">
          <CheckCircle2 className="h-4 w-4" aria-hidden /> Settings saved — the
          public quote calculator and booking form now use these numbers.
        </p>
      )}
      <div className="grid gap-2">
        <Label htmlFor="sf-phone">Business phone (internal only — never shown on the site)</Label>
        <Input id="sf-phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="grid gap-2">
          <Label htmlFor="sf-rate1">1 person ($/hr) — moving &amp; junk</Label>
          <Input id="sf-rate1" type="number" min="0" step="1" value={rate1} onChange={(e) => setRate1(e.target.value)} required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="sf-rate2">2 people ($/hr) — moving &amp; junk</Label>
          <Input id="sf-rate2" type="number" min="0" step="1" value={rate2} onChange={(e) => setRate2(e.target.value)} required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="sf-rate3">3 people ($/hr) — moving &amp; junk</Label>
          <Input id="sf-rate3" type="number" min="0" step="1" value={rate3} onChange={(e) => setRate3(e.target.value)} required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="sf-deposit">Booking deposit ($)</Label>
          <Input id="sf-deposit" type="number" min="0" step="1" value={deposit} onChange={(e) => setDeposit(e.target.value)} required />
        </div>
      </div>
      <fieldset className="grid gap-4">
        <legend className="text-sm font-semibold text-slate-200">
          Payment links (Stripe)
        </legend>
        <p className="text-sm text-slate-400">
          Customers see these after submitting a request, and each lead card
          gets a Collect button for the amount owed. Leave one blank to hide it.
        </p>
        <div className="grid gap-2">
          <Label htmlFor="sf-pay-deposit">Full Setup deposit — $125</Label>
          <Input id="sf-pay-deposit" type="url" placeholder="https://buy.stripe.com/…" value={payDepositUrl} onChange={(e) => setPayDepositUrl(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="sf-pay-balance">Full Setup balance — $125 when live</Label>
          <Input id="sf-pay-balance" type="url" placeholder="https://buy.stripe.com/…" value={payBalanceUrl} onChange={(e) => setPayBalanceUrl(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="sf-pay-basic">Basic Listing — $150 when live</Label>
          <Input id="sf-pay-basic" type="url" placeholder="https://buy.stripe.com/…" value={payBasicUrl} onChange={(e) => setPayBasicUrl(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="sf-pay-care">Maps Care Pro — $99/mo subscription</Label>
          <Input id="sf-pay-care" type="url" placeholder="https://buy.stripe.com/…" value={payCareUrl} onChange={(e) => setPayCareUrl(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="sf-pay-moving">Crew booking deposit — $50 (moving &amp; junk)</Label>
          <Input id="sf-pay-moving" type="url" placeholder="https://buy.stripe.com/…" value={payMovingUrl} onChange={(e) => setPayMovingUrl(e.target.value)} />
        </div>
      </fieldset>
      <Button type="submit" disabled={busy} className="w-fit">
        {busy ? "Saving…" : "Save settings"}
      </Button>
    </form>
  );
}
