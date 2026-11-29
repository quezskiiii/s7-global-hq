import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookingForm } from "@/components/booking-form";
import { getSettings } from "@/lib/settings";
import { formatCents } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BookPage() {
  const settings = await getSettings();
  const rates = {
    rate1Cents: settings.rate1Cents,
    rate2Cents: settings.rate2Cents,
    rate3Cents: settings.rate3Cents,
    depositCents: settings.depositCents,
  };
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <div className="grid gap-2 text-center">
        <h1 className="text-3xl font-extrabold">Book moving labor</h1>
        <p className="text-slate-300">
          Labor only — you provide the truck. 1 mover{" "}
          {formatCents(settings.rate1Cents)}/hr · 2 movers{" "}
          {formatCents(settings.rate2Cents)}/hr · 3 movers{" "}
          {formatCents(settings.rate3Cents)}/hr ·{" "}
          {formatCents(settings.depositCents)} deposit to book.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Booking request</CardTitle>
          <CardDescription>
            This sends a request, not a confirmed reservation. The owner
            approves it in the dashboard before anything is locked in, and
            you track the status from your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BookingForm rates={rates} payMovingUrl={settings.payMovingUrl} />
        </CardContent>
      </Card>
    </div>
  );
}
