import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PrintButton } from "@/components/print-button";
import { RestrictedNotice } from "@/components/restricted-notice";
import { auth } from "@/lib/auth";
import { hasDashboardAccess } from "@/lib/access";
import {
  PACKAGE_LABELS,
  SERVICE_LABELS,
  customerStatus,
  orderRef,
  toPackage,
  toStage,
} from "@/lib/domain";
import { getLead } from "@/lib/leads";
import { listTeamEmails } from "@/lib/team";
import { MAPS_PRICES, mapsBalanceDue } from "@/lib/pricing";
import { formatCents } from "@/lib/utils";

export const dynamic = "force-dynamic";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 py-2 text-sm last:border-0">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-semibold text-slate-900">{value}</span>
    </div>
  );
}

/**
 * Order confirmation / receipt. Visible only to the owner, team, or the
 * customer whose account email is on the order. Card payments themselves
 * are processed by the payment provider named on your quote, which
 * emails its own payment receipt — this
 * page is the order record.
 */
export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await auth.getSession();
  if (!user) redirect("/login");
  const { id } = await params;
  const leadId = Number.parseInt(id, 10);
  if (!Number.isInteger(leadId)) notFound();
  const lead = await getLead(leadId);
  if (!lead) notFound();

  const staff = hasDashboardAccess(user, await listTeamEmails());
  const own = lead.email.trim().toLowerCase() === user.email.toLowerCase();
  if (!staff && !own) return <RestrictedNotice email={user.email} />;

  const stage = toStage(lead.stage);
  const pkg = toPackage(lead.package);
  const status = customerStatus({
    stage,
    approved: lead.approved,
    service: lead.service,
  });
  const balance = mapsBalanceDue(pkg, stage, lead.depositPaid);
  const issued = new Date(lead.createdAt).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between print:hidden">
        <Link
          href={staff ? "/dashboard" : "/account"}
          className="flex w-fit items-center gap-1 text-sm text-cyan-300 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back
        </Link>
        <PrintButton />
      </div>

      <div className="mx-auto w-full max-w-2xl rounded-2xl bg-white p-8 text-slate-900 shadow">
        <div className="flex items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
          <div>
            <p className="text-2xl font-extrabold">S7 Maps &amp; Moving</p>
            <p className="text-sm text-slate-500">
              An S7 Global business · Atlanta, GA
            </p>
          </div>
          <div className="text-right">
            <p className="font-bold">Order confirmation</p>
            <p className="text-sm text-slate-500">{orderRef(lead.id)}</p>
          </div>
        </div>

        <div className="py-4">
          <Row label="Issued" value={issued} />
          <Row label="Customer" value={lead.name} />
          {lead.business && <Row label="Business" value={lead.business} />}
          <Row
            label="Service"
            value={
              (SERVICE_LABELS as Record<string, string>)[lead.service] ??
              lead.service
            }
          />
          <Row label="Package" value={PACKAGE_LABELS[pkg]} />
          <Row label="Status" value={status.label} />
          <Row
            label="Owner approval"
            value={lead.approved ? "Approved" : "Pending"}
          />
        </div>

        <div className="border-t border-slate-200 py-4">
          {lead.service === "moving" || lead.service === "junk" ? (
            <>
              <Row
                label="Estimated labor"
                value={formatCents(lead.estimateCents)}
              />
              <Row
                label="Booking deposit"
                value={lead.depositPaid ? "Paid" : "Due at booking"}
              />
            </>
          ) : pkg === "full" ? (
            <>
              <Row label="Full Setup total" value={formatCents(MAPS_PRICES.fullTotal)} />
              <Row
                label="Deposit ($125)"
                value={lead.depositPaid ? "Paid" : "Due"}
              />
              <Row label="Balance due" value={formatCents(balance)} />
            </>
          ) : pkg === "basic" ? (
            <>
              <Row label="Basic Listing total" value={formatCents(MAPS_PRICES.basicTotal)} />
              <Row label="Due" value="When the listing goes live" />
            </>
          ) : (
            <Row
              label="Maps Care Pro"
              value={`${formatCents(MAPS_PRICES.careMonthly)}/mo, month-to-month`}
            />
          )}
        </div>

        {lead.message && (
          <div className="border-t border-slate-200 py-4">
            <p className="text-sm font-semibold text-slate-500">Details</p>
            <p className="mt-1 whitespace-pre-line text-sm">{lead.message}</p>
          </div>
        )}

        <p className="border-t border-slate-200 pt-4 text-xs text-slate-500">
          Card payments are processed by the payment provider named on your
          quote, which emails your payment receipt for any amount paid by
          card. This page is your S7 order
          confirmation; keep the reference {orderRef(lead.id)} for support.
          Questions go through your account; the owner reviews requests
          during business hours.
        </p>
      </div>
    </div>
  );
}
