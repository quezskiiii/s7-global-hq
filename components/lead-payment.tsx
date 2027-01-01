"use client";

import { Copy, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  BOOKING_STATUSES,
  BOOKING_STATUS_LABELS,
  isBookingStatus,
  orderRef,
} from "@/lib/domain";
import {
  depositStateLabel,
  effectiveBookingStatus,
  quoteBalanceCents,
} from "@/lib/quote";
import { useLeadPayment } from "./use-lead-payment";
import { formatCents } from "@/lib/utils";
import { depositAgingLabel } from "@/lib/dashboard";
import { suggestedQuoteCents } from "@/lib/pricing";
import type { Lead } from "@/lib/db/schema";

const MANUAL_METHODS = ["Cash", "Cash App", "Venmo", "Shopify", "Stripe link", "Other"];

function when(ms: number): string {
  return ms > 0 ? new Date(ms).toLocaleString() : "—";
}

/** Quote + deposit controls for one junk/moving lead in the dashboard. */
export function LeadPayment({
  lead,
  stripeConfigured,
  onPatch,
}: {
  lead: Lead;
  stripeConfigured: boolean;
  onPatch: (id: number, patch: Partial<Lead>) => void;
}) {
  const {
    quote, setQuote, deposit, setDeposit, method, setMethod,
    busy, message, quoteUrl, sendQuote, copyQuoteLink, markPaid, setStatus, shareQuote,
  } = useLeadPayment(lead, onPatch);
  const status = effectiveBookingStatus(lead);
  const ref = orderRef(lead.id);

  return (
    <div className="grid gap-3 border-t border-slate-800 pt-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-slate-200">
          Quote &amp; deposit · {ref}
        </span>
        <Badge variant={lead.depositPaid ? "cyan" : "amber"}>
          {BOOKING_STATUS_LABELS[status]}
        </Badge>
        <Badge>{depositStateLabel(lead)}</Badge>
        {depositAgingLabel(lead) && <Badge variant="amber">{depositAgingLabel(lead)}</Badge>}
        {!stripeConfigured && <Badge variant="amber">Manual payment mode</Badge>}
      </div>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-400">
        <span>
          Quote:{" "}
          <span className="text-slate-100">
            {lead.quoteAmountCents > 0
              ? formatCents(lead.quoteAmountCents)
              : "not sent"}
          </span>
        </span>
        <span>
          Deposit:{" "}
          <span className="text-slate-100">
            {formatCents(lead.depositAmountCents)}
            {lead.depositPaid ? " paid" : ""}
          </span>
        </span>
        <span>Quote sent: {when(lead.quoteSentAt)}</span>
        <span>Deposit paid: {when(lead.depositPaidAt)}</span>
        {lead.quoteAmountCents > 0 && (
          <span>
            Balance on completion:{" "}
            {formatCents(
              quoteBalanceCents(lead.quoteAmountCents, lead.depositAmountCents),
            )}
          </span>
        )}
        {lead.paymentProvider && (
          <span>
            Paid via: {lead.paymentProvider}
            {lead.paymentMethodNote ? ` (${lead.paymentMethodNote})` : ""}
          </span>
        )}
      </dl>
      {lead.paymentFlag && (
        <p className="rounded-lg border border-red-900 bg-red-950/40 p-2 text-red-200">
          {lead.paymentFlag}
        </p>
      )}

      {!lead.depositPaid && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-slate-400">
            Final all-in quote $
            <Input
              inputMode="decimal"
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="w-28"
              aria-label={`Quote amount for ${lead.name}`}
            />
          </label>
          <label className="grid gap-1 text-slate-400">
            Deposit $
            <Input
              inputMode="decimal"
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
              className="w-20"
              aria-label={`Deposit amount for ${lead.name}`}
            />
          </label>
          {lead.quoteAmountCents === 0 && suggestedQuoteCents(lead.loadSize, lead.estimateCents) > 0 && (
            <span className="text-xs text-slate-500">Suggested from load tier — adjust freely</span>
          )}
          <button
            onClick={() => void sendQuote()}
            disabled={busy || !lead.approved}
            title={lead.approved ? undefined : "Approve this order first"}
            className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-2 font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden />
            {lead.quoteSentAt > 0 ? "Re-send quote" : "Send quote"}
          </button>
          {lead.quoteSentAt > 0 && (
            <button
              onClick={() => void copyQuoteLink()}
              disabled={busy}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-slate-200 transition hover:border-cyan-500 disabled:opacity-50"
            >
              <Copy className="h-4 w-4" aria-hidden /> Copy quote link
            </button>
          )}
          {lead.quoteSentAt > 0 && !lead.depositPaid && (
            <>
              <button onClick={() => void shareQuote("sms")} disabled={busy || !lead.phone} className="rounded-lg border border-slate-700 px-3 py-2 text-slate-200 disabled:opacity-50">Text quote</button>
              <button onClick={() => void shareQuote("whatsapp")} disabled={busy || !lead.phone} className="rounded-lg border border-slate-700 px-3 py-2 text-slate-200 disabled:opacity-50">WhatsApp</button>
              <button onClick={() => void shareQuote("email")} disabled={busy || !lead.email} className="rounded-lg border border-slate-700 px-3 py-2 text-slate-200 disabled:opacity-50">Email quote</button>
              <button onClick={() => void shareQuote("sms")} disabled={busy || !lead.phone} className="rounded-lg border border-amber-700 px-3 py-2 font-semibold text-amber-300 disabled:opacity-50">Nudge deposit</button>
            </>
          )}
        </div>
      )}
      {!lead.approved && !lead.depositPaid && (
        <p className="text-slate-500">Approve this order before sending a quote.</p>
      )}
      {quoteUrl && (
        <p className="break-all text-xs text-slate-500">{quoteUrl}</p>
      )}

      <div className="flex flex-wrap items-end gap-2">
        {!lead.depositPaid ? (
          <>
            <label className="grid gap-1 text-slate-400">
              Manual payment method
              <Select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                aria-label={`Manual payment method for ${lead.name}`}
              >
                {MANUAL_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Select>
            </label>
            <button
              onClick={() => void markPaid(true)}
              disabled={busy}
              className="rounded-lg border border-blue-700 px-3 py-2 font-semibold text-blue-300 transition hover:bg-blue-950 disabled:opacity-50"
            >
              Mark deposit paid (manual)
            </button>
          </>
        ) : lead.paymentProvider !== "stripe" ? (
          <button
            onClick={() => void markPaid(false)}
            disabled={busy}
            className="rounded-lg border border-slate-700 px-3 py-2 text-slate-300 transition hover:border-red-500 disabled:opacity-50"
          >
            Un-mark manual deposit
          </button>
        ) : (
          <p className="text-slate-500">
            Paid via Stripe — refunds are handled in Stripe.
          </p>
        )}
        <label className="grid gap-1 text-slate-400">
          Booking status
          <Select
            value={status}
            onChange={(e) => {
              if (isBookingStatus(e.target.value)) void setStatus(e.target.value);
            }}
            aria-label={`Booking status for ${lead.name}`}
          >
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {BOOKING_STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        </label>
      </div>
      {message && <p className="text-slate-300">{message}</p>}
    </div>
  );
}
