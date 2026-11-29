"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState } from "./states";
import { SERVICE_LABELS, type LeadService } from "@/lib/domain";

type Status = "idle" | "submitting" | "success" | "error";

export function LeadForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string>("");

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
        <p className="text-lg font-bold">Request received!</p>
        <p className="max-w-md text-sm text-slate-300">
          Thanks — Marquez will reach out shortly to confirm the details and
          next steps. Need it faster? Call or text (470) 866-0447.
        </p>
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
        <Select id="lf-service" name="service" defaultValue="maps-full">
          {Object.entries(SERVICE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="lf-message">Anything we should know?</Label>
        <Textarea
          id="lf-message"
          name="message"
          placeholder="Tell us about your shop, your current listing, or your move…"
        />
      </div>
      <Button type="submit" size="lg" disabled={status === "submitting"}>
        {status === "submitting" ? "Sending…" : "Send my request"}
      </Button>
    </form>
  );
}
