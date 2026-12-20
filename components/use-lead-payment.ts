"use client";

import { useState } from "react";
import type { BookingStatus } from "@/lib/domain";
import { centsToDollarsInput, parseDollarsToCents } from "@/lib/quote";
import type { Lead } from "@/lib/db/schema";

/** State + dashboard actions for the quote/deposit panel. */
export function useLeadPayment(
  lead: Lead,
  onPatch: (id: number, patch: Partial<Lead>) => void,
) {
  const [quote, setQuote] = useState(
    centsToDollarsInput(lead.quoteAmountCents || lead.estimateCents),
  );
  const [deposit, setDeposit] = useState(
    centsToDollarsInput(lead.depositAmountCents) || "50",
  );
  const [method, setMethod] = useState(lead.paymentMethodNote || "Cash");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [quoteUrl, setQuoteUrl] = useState("");


  async function call(url: string, body: unknown): Promise<Record<string, unknown>> {
    const res = await fetch(url, {
      method: url.endsWith("quote-link") ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!res.ok) {
      throw new Error(
        typeof data?.error === "string" ? data.error : "Update failed.",
      );
    }
    return data ?? {};
  }

  async function sendQuote(): Promise<void> {
    const quoteCents = parseDollarsToCents(quote);
    const depositCents = parseDollarsToCents(deposit);
    if (quoteCents === null || depositCents === null) {
      setMessage("Enter the quote and deposit as dollar amounts, e.g. 349 and 50.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const data = await call(`/api/leads/${lead.id}`, {
        sendQuote: true,
        quoteAmountCents: quoteCents,
        depositAmountCents: depositCents,
      });
      onPatch(lead.id, {
        quoteAmountCents: quoteCents,
        depositAmountCents: depositCents,
        quoteSentAt: Date.now(),
        quoteAcceptedAt: 0,
        bookingStatus: "QUOTED",
        paymentFlag: "",
      });
      setQuoteUrl(typeof data.quoteUrl === "string" ? data.quoteUrl : "");
      setMessage(
        data.quoteEmailSent
          ? `Quote emailed to ${lead.email}.`
          : "Quote saved — email not sent (check email setup). Copy the link and send it yourself.",
      );
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not send quote.");
    } finally {
      setBusy(false);
    }
  }

  async function copyQuoteLink(): Promise<void> {
    setBusy(true);
    try {
      const data = await call(`/api/leads/${lead.id}/quote-link`, {});
      const url = typeof data.quoteUrl === "string" ? data.quoteUrl : "";
      setQuoteUrl(url);
      if (url) await navigator.clipboard.writeText(url).catch(() => undefined);
      setMessage(url ? "Customer quote link copied." : "No link returned.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not get link.");
    } finally {
      setBusy(false);
    }
  }

  async function markPaid(paid: boolean): Promise<void> {
    setBusy(true);
    setMessage("");
    try {
      await call(`/api/leads/${lead.id}`, {
        depositPaid: paid,
        paymentMethodNote: method,
      });
      onPatch(lead.id, {
        depositPaid: paid,
        depositPaidAt: paid ? Date.now() : 0,
        paymentProvider: paid ? "manual" : "",
        paymentMethodNote: paid ? method : "",
        bookingStatus: paid
          ? "CONFIRMED"
          : lead.quoteSentAt > 0
            ? "QUOTED"
            : "REQUESTED",
      });
      setMessage(paid ? "Deposit marked paid." : "Deposit un-marked.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(next: BookingStatus): Promise<void> {
    try {
      await call(`/api/leads/${lead.id}`, { bookingStatus: next });
      onPatch(lead.id, { bookingStatus: next });
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Update failed.");
    }
  }

  return {
    quote, setQuote, deposit, setDeposit, method, setMethod,
    busy, message, quoteUrl, sendQuote, copyQuoteLink, markPaid, setStatus,
  };
}
