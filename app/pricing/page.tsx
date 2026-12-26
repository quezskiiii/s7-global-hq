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
    "Junk removal and moving labor use hourly crew rates of $50/$85/$125 per hour. Junk removal has a 2-hour minimum; a $50 deposit is due after quote approval and credited toward the total. Disposal and dump fees are confirmed separately before work begins. Maps setup and delivery are quoted on their service pages.",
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
          Clear rates. Clear next steps.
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
