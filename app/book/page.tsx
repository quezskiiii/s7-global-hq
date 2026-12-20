import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookingForm } from "@/components/booking-form";
import { ProgressSteps } from "@/components/progress-steps";
import { getSettings } from "@/lib/settings";
import { formatCents } from "@/lib/utils";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; source?: string }>;
}) {
  const settings = await getSettings();
  const { service, source } = await searchParams;
  const pmSource = source === "property-managers" ? source : undefined;
  const initialService = service === "junk" ? "junk" : "moving";
  const rates = {
    rate1Cents: settings.rate1Cents,
    rate2Cents: settings.rate2Cents,
    rate3Cents: settings.rate3Cents,
    depositCents: settings.depositCents,
  };
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <div className="grid gap-2 text-center">
        <h1 className="text-3xl font-extrabold">Request a booking</h1>
        <p className="text-slate-300">
          Moving labor (you provide the truck) or junk removal pickups —
          owner-operated, helper/crew size subject to availability and job
          approval. Crew labor: 1 person {formatCents(settings.rate1Cents)}
          /hr · 2 people {formatCents(settings.rate2Cents)}/hr · 3 people{" "}
          {formatCents(settings.rate3Cents)}/hr. Junk flat quotes start at
          $125 minimum pickup · $249 single room · $349 partial/half load ·
          $499 three-quarter · $599–$799 full unit/estate, with disposal
          confirmed in your final quote. Junk removal has a 2-hour minimum
          on hourly labor. The {formatCents(settings.depositCents)} deposit
          is due only after you accept your final quote, and it is credited
          toward your total. Deposit terms are confirmed in writing with
          your quote; reschedule 24+ hours before your arrival window. See
          our{" "}
          <Link href="/terms" className="text-cyan-300 hover:text-cyan-200">
            Terms
          </Link>
          ,{" "}
          <Link
            href="/cancellation"
            className="text-cyan-300 hover:text-cyan-200"
          >
            cancellation policy
          </Link>
          , and{" "}
          <Link href="/waiver" className="text-cyan-300 hover:text-cyan-200">
            removal waiver
          </Link>
          .
        </p>
      </div>
      <ProgressSteps active={1} />
      <Card>
        <CardHeader>
          <CardTitle>Booking request</CardTitle>
          <CardDescription>
            This sends a request, not a confirmed reservation. Upload photos
            of everything going for a flat quote. The owner
            approves it in the dashboard before anything is locked in, and
            you track the status from your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pmSource && (
            <p className="mb-4 rounded-xl border border-cyan-800 bg-cyan-950/40 p-4 text-sm text-slate-200">
              Property-manager cleanout: add the property/unit, access
              details (lockbox, gate, floor), and your turn deadline in
              &ldquo;Anything else?&rdquo; — before/after photo documentation
              and an itemized invoice come with every job.
            </p>
          )}
          <BookingForm
            rates={rates}
            initialService={initialService}
            source={pmSource}
          />
        </CardContent>
      </Card>
    </div>
  );
}
