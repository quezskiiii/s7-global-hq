import Link from "next/link";
import { redirect } from "next/navigation";
import { Settings as SettingsIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LeadsBoard } from "@/components/leads-board";
import { RestrictedNotice } from "@/components/restricted-notice";
import { auth } from "@/lib/auth";
import { isOwner } from "@/lib/owner";
import { toPackage, toStage } from "@/lib/domain";
import { listLeads } from "@/lib/leads";
import { getSettings } from "@/lib/settings";
import { mapsBalanceDue } from "@/lib/pricing";
import { cn, formatCents } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await auth.getSession();
  if (!user) redirect("/login");
  if (!isOwner(user)) return <RestrictedNotice email={user.email} />;

  const leads = await listLeads();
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
  const movingCount = leads.filter((l) => l.service === "moving").length;

  const stats: Array<{ label: string; value: string }> = [
    { label: "Total leads", value: String(leads.length) },
    { label: "Live / on Care", value: String(liveCount) },
    { label: "Moving jobs", value: String(movingCount) },
    { label: "Balances outstanding", value: formatCents(outstanding) },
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
        <Link
          href="/dashboard/settings"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          <SettingsIcon className="h-4 w-4" aria-hidden /> Business settings
        </Link>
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
      />
    </div>
  );
}
