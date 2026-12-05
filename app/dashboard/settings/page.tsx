import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SettingsForm } from "@/components/settings-form";
import { TeamManager } from "@/components/team-manager";
import { RestrictedNotice } from "@/components/restricted-notice";
import { auth } from "@/lib/auth";
import { isOwner } from "@/lib/owner";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await auth.getSession();
  if (!user) redirect("/login");
  if (!isOwner(user)) return <RestrictedNotice email={user.email} />;
  const settings = await getSettings();

  return (
    <div className="grid gap-6">
      <div>
        <Link
          href="/dashboard"
          className="flex w-fit items-center gap-1 text-sm text-cyan-300 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to dashboard
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold">Business settings</h1>
        <p className="text-slate-400">
          These values drive the public pricing, quote calculator, and booking
          estimates.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Contact &amp; moving rates</CardTitle>
          <CardDescription>
            Maps package prices are fixed by the service menu ($250 Full
            Setup / $150 Basic / $99/mo Maps Care Pro) and are not edited
            here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm initial={settings} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Team members</CardTitle>
          <CardDescription>
            Invite people to work the dashboard with you. They can manage
            orders and approvals, but settings and this list stay yours
            alone.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TeamManager />
        </CardContent>
      </Card>
    </div>
  );
}
