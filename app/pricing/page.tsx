import type { Metadata } from "next";
import Link from "next/link";
import { PricingSection } from "@/components/home/pricing-section";
import { buttonVariants } from "@/components/ui/button";
import { getSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing — S7 Maps & Moving",
  description:
    "Transparent pricing: Maps Full Setup $250 ($125 to start), Basic Listing $150, Maps Care Pro $99/mo. Junk flat quotes from $125; crew labor $50/$85/$125/hr; $50 deposit after you accept your final quote. Delivery by custom quote.",
};

export default async function PricingPage() {
  const settings = await getSettings();
  const rates = {
    rate1Cents: settings.rate1Cents,
    rate2Cents: settings.rate2Cents,
    rate3Cents: settings.rate3Cents,
    depositCents: settings.depositCents,
  };
  return (
    <div className="grid gap-10">
      <div className="grid gap-2">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
          Pricing
        </p>
        <h1 className="text-4xl font-extrabold uppercase tracking-tight text-slate-50 sm:text-5xl">
          No surprises. Ever.
        </h1>
        <p className="max-w-2xl text-lg text-slate-300">
          The same prices on every page, in every checkout, and on your
          receipt — because they all come from one price list.
        </p>
      </div>
      <PricingSection rates={rates} />
      <div className="flex flex-wrap gap-3">
        <Link href="/book?service=junk" className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
          Book Junk Removal
        </Link>
        <Link
          href="/faq"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "uppercase")}
        >
          Pricing questions
        </Link>
      </div>
    </div>
  );
}
