import Link from "next/link";
import { redirect } from "next/navigation";
import { Settings as SettingsIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LeadsBoard } from "@/components/leads-board";
import { RestrictedNotice } from "@/components/restricted-notice";
import { auth } from "@/lib/auth";
import { hasDashboardAccess } from "@/lib/access";
import { isOwner } from "@/lib/owner";
import { toPackage, toStage } from "@/lib/domain";
import { listLeads, listPhotosByLead } from "@/lib/leads";
import { pipelineStats } from "@/lib/dashboard";
import { listTeamEmails } from "@/lib/team";
import { getSettings } from "@/lib/settings";
import { mapsBalanceDue } from "@/lib/pricing";
import { stripeConfigured } from "@/lib/stripe";
import { cn, formatCents } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await auth.getSession();
  if (!user) redirect("/login");
  if (!hasDashboardAccess(user, await listTeamEmails())) {
    // Customers land on their own requests page, never a dead end.
    if (!isOwner(user)) redirect("/account");
    return <RestrictedNotice email={user.email} />;
  }
  const owner = isOwner(user);

  const leads = await listLeads();
  const photosByLead = Object.fromEntries(await listPhotosByLead());
  const settings = await getSettings();
  const links = {
    payDepositUrl: settings.payDepositUrl,
    payBalanceUrl: settings.payBalanceUrl,
    payBasicUrl: settings.payBasicUrl,
    payCareUrl: settings.payCareUrl,
    payMovingUrl: settings.payMovingUrl,
  };
  const outstanding = leads.reduce(
    (sum, l) =>
      sum + mapsBalanceDue(toPackage(l.package), toStage(l.stage), l.depositPaid),
    0,
  );
  const liveCount = leads.filter((l) => {
    const s = toStage(l.stage);
    return s === "live" || s === "care";
  }).length;
  const awaitingApproval = leads.filter((l) => !l.approved).length;

  const pipe = pipelineStats(leads);
  const stats: Array<{ label: string; value: string }> = [
    { label: "Total leads", value: String(leads.length) },
    { label: "Awaiting approval", value: String(awaitingApproval) },
    { label: "Jobs today", value: String(pipe.todayJobs) },
    { label: "Follow-ups due", value: String(pipe.dueFollowUps) },
    { label: "Junk quoted (unpaid)", value: formatCents(pipe.quotedCents) },
    { label: "Deposits pending", value: formatCents(pipe.depositsPendingCents) },
    { label: "Collected (7d, by lead date)", value: formatCents(pipe.collectedWeekCents) },
    { label: "Maps balances / live", value: `${formatCents(outstanding)} · ${liveCount}` },
  ];

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">Leads dashboard</h1>
          <p className="text-slate-400">
            Signed in as {user.name} ({user.email})
          </p>
        </div>
        {owner && (
          <Link
            href="/dashboard/settings"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            <SettingsIcon className="h-4 w-4" aria-hidden /> Business settings
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-5">
              <p className="text-2xl font-extrabold">{s.value}</p>
              <p className="text-sm text-slate-400">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <LeadsBoard
        initialLeads={leads}
        links={links}
        movingDepositCents={settings.depositCents}
        photosByLead={photosByLead}
        stripeConfigured={stripeConfigured()}
      />
    </div>
  );
}
