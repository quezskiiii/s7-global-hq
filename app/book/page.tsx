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
import { Camera, FileCheck2, Wallet } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Book Junk Removal or Moving Labor — Metro Atlanta | S7 Global Solutions",
  description:
    "Send photos, get a flat quote, $50 deposit only after you approve. Junk removal and moving labor across Metro Atlanta.",
};

const JUNK_TIERS = [
  { price: "$125", label: "Minimum pickup" },
  { price: "$249", label: "Single room" },
  { price: "$349", label: "Partial / half load" },
  { price: "$499", label: "Three-quarter load" },
  { price: "$599–$799", label: "Full unit / estate" },
] as const;

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; source?: string }>;
}) {
  const settings = await getSettings();
  const { service, source } = await searchParams;
  const pmSource = source === "property-managers" ? source : undefined;
  const initialService = service === "junk" ? "junk" : "moving";
  const junk = initialService === "junk";
  const deposit = formatCents(settings.depositCents);
  const rates = {
    rate1Cents: settings.rate1Cents,
    rate2Cents: settings.rate2Cents,
    rate3Cents: settings.rate3Cents,
    depositCents: settings.depositCents,
  };
  const steps = [
    { icon: Camera, title: "Send photos + ZIP", text: "Show us everything going." },
    { icon: FileCheck2, title: "Get a flat quote", text: "Disposal confirmed in the total." },
    { icon: Wallet, title: `Approve + ${deposit} deposit`, text: "Deposit counts toward your total." },
  ];
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <div className="grid gap-2 text-center">
        <h1 className="text-3xl font-extrabold sm:text-4xl">
          {junk ? "Request junk removal" : "Request moving labor"}
        </h1>
        <p className="text-base text-slate-300 sm:text-lg">
          Send photos. Get a flat quote back same business day (Mon–Sat 8am–8pm ET). Pay deposit only after you approve.
        </p>
      </div>

      <ol className="grid grid-cols-3 gap-2 sm:gap-3" aria-label="How it works">
        {steps.map((step, i) => (
          <li
            key={step.title}
            className="grid content-start gap-1 rounded-2xl border border-cyan-300/20 bg-navy-900 p-3 text-center sm:p-4"
          >
            <step.icon className="mx-auto h-6 w-6 text-cyan-400" aria-hidden />
            <p className="text-xs font-extrabold text-slate-100 sm:text-sm">
              {i + 1}. {step.title}
            </p>
            <p className="hidden text-xs text-slate-400 sm:block">{step.text}</p>
          </li>
        ))}
      </ol>

      {junk && (
        <section aria-label="Junk removal pricing" className="grid gap-2">
          <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-5">
            {JUNK_TIERS.map((tier, i) => (
              <div
                key={tier.label}
                className={`rounded-2xl border border-cyan-300/20 bg-navy-900 p-3 text-center sm:p-4 ${
                  i === JUNK_TIERS.length - 1 ? "col-span-2 md:col-span-1" : ""
                }`}
              >
                <p className="text-lg font-extrabold text-cyan-300 sm:text-xl">
                  {tier.price}
                </p>
                <p className="text-xs font-semibold text-slate-300">{tier.label}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-slate-400">
            One flat total, disposal included — final total confirmed from
            your photos before work starts. No hourly billing on junk removal.
            Quote back same business day, Mon–Sat 8am–8pm ET.
          </p>
        </section>
      )}

      <details className="rounded-2xl border border-slate-800 bg-navy-900 px-4 py-3 text-sm text-slate-300">
        <summary className="cursor-pointer font-bold text-slate-100">
          Good to know
        </summary>
        <ul className="mt-2 grid list-disc gap-1 pl-5">
          <li>Disposal is confirmed in your final quote — no surprise fees.</li>
          <li>
            {deposit} deposit is due only after you accept your written
            quote, paid through the secure payment link sent with your quote,
            and credited toward your total — never an extra fee.
          </li>
          <li>Reschedule free 24+ hours before your arrival window; deposit terms confirmed in writing with your quote.</li>
          <li>
            Owner-operated; crew size confirmed in your written quote.
            {!junk && " Moving is labor-only — you provide the truck."}
          </li>
          <li>
            See our{" "}
            <Link href="/terms" className="font-semibold text-cyan-300 hover:underline">
              Terms
            </Link>
            ,{" "}
            <Link href="/cancellation" className="font-semibold text-cyan-300 hover:underline">
              cancellation policy
            </Link>
            , and{" "}
            <Link href="/waiver" className="font-semibold text-cyan-300 hover:underline">
              removal waiver
            </Link>
            .
          </li>
        </ul>
      </details>

      <ProgressSteps active={1} />
      <Card>
        <CardHeader>
          <CardTitle>Booking request</CardTitle>
          <CardDescription>
            This sends a request, not a confirmed reservation. We review it
            and send your flat quote before anything is locked in.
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
