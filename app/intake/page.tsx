import { LayoutDashboard } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LeadForm } from "@/components/lead-form";
import { ProgressSteps } from "@/components/progress-steps";
import { isService, type LeadService } from "@/lib/domain";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function IntakePage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const settings = await getSettings();
  const { service } = await searchParams;
  const initialService: LeadService =
    service && isService(service) ? service : "maps-full";
  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <div className="grid gap-2 text-center">
        <h1 className="text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
          Start your S7 request
        </h1>
        <p className="text-slate-300">
          Two minutes, no obligation. Marquez reviews every request personally
          in the owner dashboard and follows up through your account.
        </p>
      </div>
      <ProgressSteps active={1} />
      <Card>
        <CardHeader>
          <CardTitle>Request details</CardTitle>
          <CardDescription>
            Maps setup, the Care Pro plan, a delivery quote, or a crew —
            pick the service and tell us what you need.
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
            initialService={initialService}
          />
        </CardContent>
      </Card>
      <p className="flex items-center justify-center gap-2 text-sm text-slate-400">
        <LayoutDashboard className="h-4 w-4" aria-hidden /> Reviewed by the owner during business hours — this form lands in
        the owner dashboard.
      </p>
    </div>
  );
}
