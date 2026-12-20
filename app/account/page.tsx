import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/states";
import { InstallApp } from "@/components/install-app";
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
import { listLeadsForEmail } from "@/lib/leads";
import { listTeamEmails } from "@/lib/team";
import { getSettings } from "@/lib/settings";
import { mapsBalanceDue } from "@/lib/pricing";
import { collectionFor } from "@/lib/payments";
import { isLaborService } from "@/lib/domain";
import { issueQuoteToken } from "@/lib/quote-token";
import { cn, formatCents } from "@/lib/utils";

export const dynamic = "force-dynamic";

/**
 * A customer's own view: every request tied to their account email —
 * and nothing else. Status comes from the real pipeline (stage +
 * owner approval), shown as plain words and a progress bar.
 */
export default async function AccountPage() {
  const user = await auth.getSession();
  if (!user) redirect("/login");
  if (hasDashboardAccess(user, await listTeamEmails())) {
    redirect("/dashboard");
  }

  const leads = await listLeadsForEmail(user.email);
  const settings = await getSettings();
  const links = {
    payDepositUrl: settings.payDepositUrl,
    payBalanceUrl: settings.payBalanceUrl,
    payBasicUrl: settings.payBasicUrl,
    payCareUrl: settings.payCareUrl,
    payMovingUrl: settings.payMovingUrl,
  };

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-extrabold">My requests</h1>
        <p className="text-slate-400">
          Signed in as {user.name} ({user.email}). You only ever see your
          own requests here. Every request is reviewed by the owner during business hours and
          goes straight to the owner&apos;s dashboard; status updates appear
          here as the work moves.
        </p>
      </div>
      <InstallApp variant="card" />

      {leads.length === 0 ? (
        <EmptyState
          title="No requests yet"
          body="When you submit an intake or a booking with this email, it will show up here with live status."
        />
      ) : (
        <div className="grid gap-4">
          {leads.map((lead) => {
            const stage = toStage(lead.stage);
            const pkg = toPackage(lead.package);
            const status = customerStatus({
              stage,
              approved: lead.approved,
              service: lead.service,
            });
            const balance = mapsBalanceDue(pkg, stage, lead.depositPaid);
            const labor = isLaborService(lead.service);
            const quoteHref =
              labor && lead.quoteSentAt > 0 && !lead.depositPaid
                ? `/quote/${orderRef(lead.id)}?token=${encodeURIComponent(
                    issueQuoteToken({
                      leadId: lead.id,
                      quoteAmountCents: lead.quoteAmountCents,
                      depositAmountCents: lead.depositAmountCents,
                    }),
                  )}`
                : null;
            const collection = labor
              ? null
              : collectionFor(
              {
                service: lead.service,
                pkg,
                stage,
                depositPaid: lead.depositPaid,
                approved: lead.approved,
                movingDepositCents: settings.depositCents,
              },
              links,
            );
            return (
              <Card key={lead.id}>
                <CardContent className="grid gap-3 pt-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-bold">
                        {orderRef(lead.id)} —{" "}
                        {(SERVICE_LABELS as Record<string, string>)[
                          lead.service
                        ] ?? lead.service}
                      </p>
                      <p className="text-sm text-slate-400">
                        Submitted{" "}
                        {new Date(lead.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}{" "}
                        · {PACKAGE_LABELS[pkg]}
                      </p>
                    </div>
                    <Badge variant={status.pct >= 100 ? "cyan" : "cyan"}>
                      {status.label}
                    </Badge>
                  </div>
                  <div>
                    <div
                      className="h-2.5 overflow-hidden rounded-full bg-slate-800"
                      role="progressbar"
                      aria-valuenow={status.pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={status.label}
                    >
                      <div
                        className="h-full rounded-full bg-cyan-500 transition-all"
                        style={{ width: `${status.pct}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {status.label} — updated by the owner as your order
                      moves. No order goes out without owner approval.
                    </p>
                  </div>
                  {lead.message.trim() !== "" && (
                    <div className="rounded-lg bg-slate-950 p-3">
                      <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                        Your details
                      </p>
                      <p className="mt-1 text-sm whitespace-pre-line text-slate-300">
                        {lead.message}
                      </p>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    {lead.service === "moving" || lead.service === "junk" ? (
                      <span className="text-slate-300">
                        Estimate:{" "}
                        <span className="font-semibold text-cyan-300">
                          {formatCents(lead.estimateCents)}
                        </span>{" "}
                        {lead.quoteAmountCents > 0
                          ? ` · Quote ${formatCents(lead.quoteAmountCents)}`
                          : ""}{" "}
                        · Deposit{" "}
                        {lead.depositPaid
                          ? "paid"
                          : lead.quoteSentAt > 0
                            ? "due on quote acceptance"
                            : "due after your quote"}
                      </span>
                    ) : (
                      <span className="text-slate-300">
                        Balance due:{" "}
                        <span className="font-semibold text-cyan-300">
                          {formatCents(balance)}
                        </span>
                      </span>
                    )}
                    <span className="ml-auto flex gap-2">
                      {quoteHref && (
                        <Link
                          href={quoteHref}
                          className={cn(buttonVariants({ size: "sm" }))}
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                          Review quote &amp; pay deposit
                        </Link>
                      )}
                      {collection && (
                        <a
                          href={collection.url}
                          target="_blank"
                          rel="noreferrer"
                          className={cn(buttonVariants({ size: "sm" }))}
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                          Pay {formatCents(collection.amountCents)} —{" "}
                          {collection.label}
                        </a>
                      )}
                      <Link
                        href={`/receipt/${lead.id}`}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                        )}
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden /> Receipt
                      </Link>
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Link href="/intake" className={cn(buttonVariants({}))}>
          New Maps request
        </Link>
        <Link
          href="/book"
          className={cn(buttonVariants({ variant: "secondary" }))}
        >
          New moving booking
        </Link>
      </div>
    </div>
  );
}
