import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import type { MovingRates } from "@/lib/pricing";
import { cn, formatCents } from "@/lib/utils";

const TIERS = [
  { name: "Minimum pickup", price: "$125", note: "Single item / small pile" },
  { name: "Single room", price: "$249", note: "One room cleared" },
  { name: "Partial / half load", price: "$349", note: "Most popular", featured: true },
  { name: "Three-quarter load", price: "$499", note: "Big cleanouts" },
  { name: "Full unit / estate", price: "$599–$799", note: "Most full units $649 · quoted from photos" },
];

export function PricingSection({ rates }: { rates: MovingRates }) {
  return (
    <section className="reveal grid gap-6" aria-label="Junk removal pricing">
      <div className="grid gap-1">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
          Flat pricing
        </p>
        <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          One flat total. Disposal included.
        </h2>
        <p className="max-w-2xl text-slate-300">
          Price-lock guarantee: your written flat quote is your total — it does not change on arrival unless you add items. On-time window confirmed in writing with your quote.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {TIERS.map((tier) => (
          <article
            key={tier.name}
            className={cn(
              "grid content-start gap-1 rounded-2xl border bg-navy-900 p-5 transition-transform duration-200 hover:-translate-y-0.5",
              tier.featured
                ? "relative border-2 border-cyan-400 bg-navy-800 shadow-lg shadow-cyan-500/10 lg:-my-3 lg:py-8"
                : "border-slate-800",
            )}
          >
            {tier.featured ? (
              <span className="w-fit rounded-full bg-cyan-400 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-navy-950">
                Most popular
              </span>
            ) : null}
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-300">
              {tier.name}
            </h3>
            <p className={cn("font-extrabold text-cyan-300", tier.featured ? "text-4xl" : "text-3xl")}>{tier.price}</p>
            <p className="text-sm text-slate-400">{tier.note}</p>
          </article>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-300">
        <span>
          {formatCents(rates.depositCents)} deposit only after you accept your
          quote — credited to your total
        </span>
        <Link href="/book?service=junk" className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
          Get my flat quote <ArrowRight className="h-5 w-5" aria-hidden />
        </Link>
      </div>
      <aside className="rounded-2xl border border-slate-800 bg-navy-900/60 p-5" aria-label="Moving labor, separate service">
        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-200">Moving labor — separate service</h3>
        <p className="mt-1 text-sm text-slate-400">
          Hourly crew for loading, unloading, and in-home moves (not junk removal): {formatCents(rates.rate1Cents)}/
          {formatCents(rates.rate2Cents)}/{formatCents(rates.rate3Cents)} per hr by crew size · 2-hr minimum.{" "}
          <Link href="/book" className="font-semibold text-cyan-300 hover:text-cyan-200">Book moving labor</Link>
        </p>
      </aside>
    </section>
  );
}
