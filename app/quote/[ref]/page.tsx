import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { QuotePayButton } from "@/components/quote-pay-button";
import {
  isLaborService,
  isService,
  orderRef,
  parseOrderRef,
  SERVICE_LABELS,
  toBookingStatus,
} from "@/lib/domain";
import { getLead } from "@/lib/leads";
import { quoteBalanceCents } from "@/lib/quote";
import { verifyQuoteToken } from "@/lib/quote-token";
import { formatCents } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Your S7 Quote | S7 Maps & Moving",
  description:
    "Review your final all-in S7 quote and pay your booking deposit, credited toward your total.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto grid max-w-2xl gap-6">{children}</div>;
}

function InvalidQuote() {
  return (
    <Shell>
      <Card>
        <CardContent className="grid gap-3 pt-6">
          <h1 className="text-2xl font-extrabold">Quote link not valid</h1>
          <p className="text-slate-300">
            This quote link is invalid, has expired, or the quote changed
            since it was sent. A booking reference alone is not enough to
            open a quote — please use the full link from your quote email,
            or reply to that email with your booking reference and S7 will
            send a fresh link.
          </p>
          <Link href="/book?service=junk" className="text-cyan-300 hover:text-cyan-200">
            Start a new booking request
          </Link>
        </CardContent>
      </Card>
    </Shell>
  );
}

export default async function QuotePage({
  params,
  searchParams,
}: {
  params: Promise<{ ref: string }>;
  searchParams: Promise<{ token?: string; payment?: string }>;
}) {
  const { ref } = await params;
  const { token = "", payment = "" } = await searchParams;
  const leadId = parseOrderRef(ref);
  if (leadId === null) return <InvalidQuote />;
  const lead = await getLead(leadId);
  if (
    !lead ||
    !isLaborService(lead.service) ||
    lead.quoteSentAt === 0 ||
    !verifyQuoteToken(token, {
      leadId,
      quoteAmountCents: lead.quoteAmountCents,
      depositAmountCents: lead.depositAmountCents,
    })
  ) {
    return <InvalidQuote />;
  }

  const refCode = orderRef(lead.id);
  const label = isService(lead.service)
    ? SERVICE_LABELS[lead.service]
    : lead.service;
  const balance = quoteBalanceCents(
    lead.quoteAmountCents,
    lead.depositAmountCents,
  );
  const status = toBookingStatus(lead.bookingStatus);
  const junk = lead.service === "junk";

  return (
    <Shell>
      <header className="grid gap-2">
        <h1 className="text-3xl font-extrabold">Your S7 quote</h1>
        <p className="text-slate-400">
          {label} · Booking reference {refCode} · S7 Maps &amp; Moving
          (S7 Global LLC), owner-operated in South Atlanta
        </p>
      </header>

      {payment === "success" && !lead.depositPaid && (
        <p className="rounded-xl border border-cyan-800 bg-cyan-950/40 p-4 text-sm text-cyan-100">
          Payment submitted — we are confirming it now. This page updates
          once the payment is verified, and you will get a deposit
          confirmation email. Refresh in a minute if it still shows the
          deposit as due.
        </p>
      )}
      {payment === "cancelled" && !lead.depositPaid && (
        <p className="rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300">
          Payment was cancelled — nothing was charged. Your quote is still
          here when you are ready.
        </p>
      )}

      <Card>
        <CardContent className="grid gap-4 pt-6">
          <dl className="grid gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-400">
                Final all-in quote{junk ? " (disposal confirmed)" : ""}
              </dt>
              <dd className="text-lg font-extrabold text-cyan-300">
                {formatCents(lead.quoteAmountCents)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-400">Deposit due on acceptance</dt>
              <dd className="font-semibold">
                {formatCents(lead.depositAmountCents)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-slate-800 pt-2">
              <dt className="text-slate-400">
                Balance due on completion (Cash, Cash App, or Venmo)
              </dt>
              <dd className="font-semibold">{formatCents(balance)}</dd>
            </div>
          </dl>
          <p className="flex items-start gap-2 text-sm text-slate-400">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" aria-hidden />
            The deposit is credited toward your total — it is not an extra
            fee. No deposit is due until you accept this quote. Helper/crew
            is subject to availability and job approval.
          </p>

          {lead.depositPaid ? (
            <p className="flex items-center gap-2 rounded-xl border border-emerald-800 bg-emerald-950/40 p-4 font-semibold text-emerald-200">
              <CheckCircle2 className="h-5 w-5" aria-hidden />
              Deposit received — your booking is confirmed. Balance{" "}
              {formatCents(balance)} due on completion.
            </p>
          ) : status === "CANCELLED" ? (
            <p className="rounded-xl border border-red-900 bg-red-950/40 p-4 text-sm text-red-200">
              This booking was cancelled. Reply to your quote email with
              reference {refCode} if that is a mistake.
            </p>
          ) : (
            <QuotePayButton
              refCode={refCode}
              token={token}
              depositCents={lead.depositAmountCents}
            />
          )}
        </CardContent>
      </Card>

      <footer className="grid gap-2 text-sm text-slate-400">
        <p>
          Need to reschedule or cancel? Reply to your quote email with your
          booking reference ({refCode}) — reschedule 24+ hours before your
          arrival window.
        </p>
        <nav className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Legal">
          <Link href="/terms" className="text-cyan-300 hover:text-cyan-200">
            Terms of Service
          </Link>
          <Link href="/cancellation" className="text-cyan-300 hover:text-cyan-200">
            Cancellation &amp; Rescheduling
          </Link>
          <Link href="/waiver" className="text-cyan-300 hover:text-cyan-200">
            Removal Authorization (Waiver)
          </Link>
          <Link href="/privacy" className="text-cyan-300 hover:text-cyan-200">
            Privacy Policy
          </Link>
        </nav>
      </footer>
    </Shell>
  );
}
