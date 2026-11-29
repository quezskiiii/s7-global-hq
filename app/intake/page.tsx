import { Phone } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LeadForm } from "@/components/lead-form";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function IntakePage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <div className="grid gap-2 text-center">
        <h1 className="text-3xl font-extrabold">Start your request</h1>
        <p className="text-slate-300">
          Two minutes, no obligation. Marquez reviews every request personally
          and follows up by phone or text.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Intake form</CardTitle>
          <CardDescription>
            Maps setup, a Care plan, or moving labor — pick the service and
            tell us what you need.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LeadForm
            links={{
              payDepositUrl: settings.payDepositUrl,
              payBalanceUrl: settings.payBalanceUrl,
              payBasicUrl: settings.payBasicUrl,
              payCareUrl: settings.payCareUrl,
              payMovingUrl: settings.payMovingUrl,
            }}
            movingDepositCents={settings.depositCents}
          />
        </CardContent>
      </Card>
      <p className="flex items-center justify-center gap-2 text-sm text-slate-400">
        <Phone className="h-4 w-4" aria-hidden /> Prefer to talk? Call or text{" "}
        {settings.businessPhone}
      </p>
    </div>
  );
}
