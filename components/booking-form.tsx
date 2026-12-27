"use client";

import { useMemo, useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState } from "./states";
import { PhotoPicker, preparePhoto, type PickedPhoto } from "./photo-picker";
import { BookingAgreement } from "./booking-agreement";
import Link from "next/link";
import { isCoreServiceZip, normalizeZip } from "@/lib/service-area";
import {
  junkQuote,
  movingQuote,
  type CrewSize,
  type MovingRates,
} from "@/lib/pricing";
import { formatCents } from "@/lib/utils";

type Status = "idle" | "submitting" | "success" | "error";
export type BookingService = "moving" | "junk";

export function BookingForm({
  rates,
  initialService = "moving",
  source,
}: {
  rates: MovingRates;
  initialService?: BookingService;
  source?: "property-managers";
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string>("");
  const [service, setService] = useState<BookingService>(initialService);
  const [crew, setCrew] = useState<CrewSize>(2);
  const [hours, setHours] = useState<string>("3");
  const [bookingRef, setBookingRef] = useState<string>("");
  const [zip, setZip] = useState<string>("");
  const [zipError, setZipError] = useState<string>("");
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [photosReceived, setPhotosReceived] = useState<number>(0);
  const [outOfArea, setOutOfArea] = useState<boolean>(false);
  const [agreed, setAgreed] = useState<boolean>(false);
  const [signerName, setSignerName] = useState<string>("");
  const [marketingOptIn, setMarketingOptIn] = useState<boolean>(false);
  const [agreementError, setAgreementError] = useState<string>("");
  const [emailSent, setEmailSent] = useState<boolean>(false);
  const [date, setDate] = useState<string>("");
  const [dateError, setDateError] = useState<string>("");
  const todayStr = new Date().toLocaleDateString("en-CA");
  const dateIsSunday = date !== "" && new Date(`${date}T12:00:00Z`).getUTCDay() === 0;
  const dateIsPast = date !== "" && date < todayStr;

  const junk = service === "junk";
  const zipValid = normalizeZip(zip) !== null;
  const zipOutOfArea = zipValid && !isCoreServiceZip(zip);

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

  async function onSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (!date || dateIsPast || dateIsSunday) {
      setDateError("Choose an available date: Monday-Saturday. Sundays and past dates are unavailable.");
      return;
    }
    setDateError("");
    if (!zipValid) {
      setZipError("Enter a valid 5-digit ZIP code.");
      return;
    }
    if (!agreed || signerName.trim() === "") {
      setAgreementError(
        "Please check the agreement box and type your full name to sign.",
      );
      return;
    }
    setAgreementError("");
    setZipError("");
    setStatus("submitting");
    const data = new FormData(e.currentTarget);
    const payload = {
      kind: "booking",
      service,
      name: String(data.get("name") ?? ""),
      phone: String(data.get("phone") ?? ""),
      email: String(data.get("email") ?? ""),
      date: String(data.get("date") ?? ""),
      crew,
      hours: parsedHours,
      addresses: String(data.get("addresses") ?? ""),
      zip: normalizeZip(zip) ?? zip,
      photoCount: photos.length,
      agreedToTerms: agreed,
      signerName: signerName.trim(),
      marketingPhotoOptIn: marketingOptIn,
      message: String(data.get("message") ?? ""),
      ...(source ? { source } : {}),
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
      const record =
        typeof body === "object" && body !== null
          ? (body as Record<string, unknown>)
          : {};
      setBookingRef(typeof record.ref === "string" ? record.ref : "");
      setOutOfArea(record.outOfArea === true);
      setEmailSent(record.customerEmailSent === true);
      // Upload photos one by one with the signed token for this lead.
      let received = 0;
      const leadId = typeof record.id === "number" ? record.id : null;
      const token =
        typeof record.uploadToken === "string" ? record.uploadToken : null;
      if (leadId !== null && token) {
        for (const photo of photos) {
          try {
            const blob = await preparePhoto(photo.file);
            const form = new FormData();
            form.append("photo", blob, photo.file.name);
            const up = await fetch(`/api/leads/${leadId}/photos`, {
              method: "POST",
              headers: { "x-upload-token": token },
              body: form,
            });
            if (up.ok) received += 1;
          } catch {
            // Counted as not received; success screen reports the tally.
          }
        }
      }
      setPhotosReceived(received);
      setStatus("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-cyan-800 bg-cyan-950/40 p-8 text-center">
        <CheckCircle2 className="h-10 w-10 text-cyan-400" aria-hidden />
        <p className="text-lg font-bold">Request received — awaiting owner review</p>
        {bookingRef && (
          <p className="text-sm font-semibold text-cyan-300">
            Booking reference: {bookingRef}
          </p>
        )}
        <p className="max-w-md text-sm text-slate-300">
          This is not yet a confirmed appointment. Marquez reviews your
          request and sends a final all-in quote
          {junk ? " including disposal" : ""}. The{" "}
          {formatCents(rates.depositCents)} deposit is due only after you
          accept that quote — payment instructions come with the quote, and
          the deposit is credited toward your total. Deposit terms are
          confirmed in writing with your quote; reschedule 24+ hours before
          your arrival window. Watch your account for the approval and
          status.
        </p>
        <p className="max-w-md text-sm text-slate-300">
          {emailSent
            ? "A confirmation email with your booking reference is on its way to the email you entered."
            : "Save your booking reference above — quote and deposit instructions come in writing once the owner reviews your request."}{" "}
          <Link href="/terms" className="text-cyan-300 hover:text-cyan-200">
            Terms
          </Link>{" "}
          ·{" "}
          <Link
            href="/cancellation"
            className="text-cyan-300 hover:text-cyan-200"
          >
            Cancellation policy
          </Link>{" "}
          ·{" "}
          <Link href="/waiver" className="text-cyan-300 hover:text-cyan-200">
            Waiver
          </Link>
        </p>
        {photos.length > 0 && (
          <p className="text-sm font-semibold text-cyan-300">
            Photos received: {photosReceived} of {photos.length}
            {photosReceived < photos.length
              ? " — the rest didn't upload; mention it in your reply to the quote."
              : ""}
          </p>
        )}
        {outOfArea && (
          <p className="max-w-md text-sm text-amber-300">
            Your ZIP is outside our core South Atlanta area — availability
            and any travel fee are confirmed by the owner with your quote,
            not guaranteed.
          </p>
        )}
        <Button
          variant="outline"
          onClick={() => {
            setPhotos([]);
            setPhotosReceived(0);
            setStatus("idle");
          }}
        >
          Make another request
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      {status === "error" && <ErrorState message={error} />}
      <div className="grid gap-2">
        <Label>What do you need? *</Label>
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
              className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                service === opt.value
                  ? "border-cyan-400 bg-cyan-950 text-cyan-200"
                  : "border-slate-700 text-slate-300 hover:border-slate-500"
              }`}
              aria-pressed={service === opt.value}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      <p className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-300">
        {junk
          ? "What's included: we lift, load, and haul it away — furniture, appliances, mattresses, and cleanouts. 2-hour minimum; disposal fees are confirmed with you before work starts."
          : "What's included: owner-operated labor for loading, unloading, and in-home placement — furniture, appliances, storage units. Helper/crew size is subject to availability and job approval. You provide the truck."}
      </p>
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
          <Label htmlFor="bf-date">{junk ? "Pickup date" : "Move date"} *</Label>
          <Input
            id="bf-date"
            name="date"
            type="date"
            required
            min={todayStr}
            value={date}
            onChange={(e) => { setDate(e.target.value); setDateError(""); }}
            aria-invalid={dateIsSunday || dateIsPast || dateError !== ""}
          />
          <p className="text-xs text-slate-500">Available Monday-Saturday. Sundays unavailable.</p>
          {(dateIsSunday || dateIsPast || dateError) && (
            <p className="text-xs font-semibold text-amber-300">{dateError || "That date is unavailable — pick Monday-Saturday, today or later."}</p>
          )}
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
            <option value="1">1 {junk ? "person" : "mover"} — {formatCents(rates.rate1Cents)}/hr</option>
            <option value="2">2 {junk ? "people" : "movers"} — {formatCents(rates.rate2Cents)}/hr</option>
            <option value="3">3 {junk ? "people" : "movers"} — {formatCents(rates.rate3Cents)}/hr</option>
          </Select>
          <p className="text-xs text-slate-500">
            {junk
              ? crew === 1
                ? "Best for a few items or a small pickup."
                : crew === 2
                  ? "Best for most pickups."
                  : "Best for big cleanouts."
              : crew === 1
                ? "Best for small loads and studio apartments."
                : crew === 2
                  ? "Best for most moves."
                  : "Best for large or heavy jobs."}{" "}
            Owner-operated; helper/crew size subject to availability and job
            approval.
          </p>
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
          {junk && (
            <p className="text-xs text-slate-500">2-hour minimum on junk removal.</p>
          )}
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="bf-addresses">
          {junk
            ? "Pickup address / what we're hauling *"
            : "Addresses / what we're moving *"}
        </Label>
        <Textarea
          id="bf-addresses"
          name="addresses"
          required
          placeholder={
            junk
              ? "Pickup address, stairs/access, and the items — furniture, appliances, debris, cleanout…"
              : "Pickup address, drop-off address, stairs/elevator, big items…"
          }
        />
      </div>
      <div className="grid gap-2 sm:max-w-xs">
        <Label htmlFor="bf-zip">{junk ? "Pickup ZIP" : "Pickup ZIP"} *</Label>
        <Input
          id="bf-zip"
          name="zip"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="30331"
          required
          value={zip}
          onChange={(e) => {
            setZip(e.target.value);
            if (zipError) setZipError("");
          }}
          aria-invalid={zipError ? true : undefined}
        />
        {zipError && <p className="text-sm text-red-300">{zipError}</p>}
        {zipOutOfArea && !zipError && (
          <p className="text-xs text-amber-300">
            That ZIP is outside our core South Atlanta area — submit anyway
            and the owner will confirm availability and any travel fee with
            your quote.
          </p>
        )}
      </div>
      <PhotoPicker photos={photos} onChange={setPhotos} />
      <div className="grid gap-2">
        <Label htmlFor="bf-message">Anything else?</Label>
        <Textarea
          id="bf-message"
          name="message"
          defaultValue={
            source === "property-managers"
              ? "Property-manager cleanout — property/unit, access (lockbox/gate/floor), and turn deadline:"
              : undefined
          }
        />
      </div>
      {quote &&
        (() => {
          const rateCents =
            crew === 1
              ? rates.rate1Cents
              : crew === 2
                ? rates.rate2Cents
                : rates.rate3Cents;
          const billedHours = quote.laborCents / rateCents;
          const crewWord = junk
            ? crew === 1
              ? "person"
              : "people"
            : crew === 1
              ? "mover"
              : "movers";
          return (
            <div className="grid gap-1.5 rounded-lg bg-slate-950 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Crew</span>
                <span className="font-semibold">
                  {crew} {crewWord} × {formatCents(rateCents)}/hr
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">
                  {junk ? "Billed hours" : "Estimated hours"}
                </span>
                <span className="font-semibold">
                  {billedHours}
                  {junk && billedHours > parsedHours
                    ? " (2-hour minimum applied)"
                    : ""}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2">
                <span className="text-slate-400">Estimated labor total</span>
                <span className="font-bold text-cyan-300">
                  {formatCents(quote.totalCents)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Deposit after quote approval</span>
                <span className="font-semibold">
                  {formatCents(quote.depositCents)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">
                  {junk ? "Due on pickup day" : "Due on move day"}
                </span>
                <span className="font-semibold">
                  {formatCents(quote.dueDayOfCents)}
                </span>
              </div>
              <p className="pt-1.5 text-xs text-slate-500">
                {junk
                  ? "Estimate only. Final all-in total (including disposal) is confirmed after owner review and approved by you before any deposit is due. Deposit is credited toward your total; deposit terms are confirmed in writing with your quote. Reschedule 24+ hours before your arrival window."
                  : "Labor only — you provide the truck. Final total is confirmed after owner review and approved by you before any deposit is due; deposit is credited toward your total. Deposit terms are confirmed in writing with your quote. Reschedule 24+ hours before your arrival window. Payment is through secure S7 Global Solutions checkout after quote approval — never pay before your written quote."}
              </p>
            </div>
          );
        })()}
      <BookingAgreement
        agreed={agreed}
        onAgreedChange={setAgreed}
        signerName={signerName}
        onSignerNameChange={setSignerName}
        marketingOptIn={marketingOptIn}
        onMarketingOptInChange={setMarketingOptIn}
        error={agreementError}
      />
      <Button type="submit" variant="booking" size="lg" disabled={status === "submitting" || !quote}>
        {status === "submitting"
          ? photos.length > 0
            ? "Sending request + photos…"
            : "Sending…"
          : junk
            ? "Request my pickup"
            : "Request my crew"}
      </Button>
    </form>
  );
}
