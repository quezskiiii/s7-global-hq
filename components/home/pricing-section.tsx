import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { QuoteCalculator } from "@/components/quote-calculator";
import { buttonVariants } from "@/components/ui/button";
import { MAPS_PACKAGES } from "@/lib/catalog";
import type { MovingRates } from "@/lib/pricing";
import { cn, formatCents } from "@/lib/utils";

export function PricingSection({ rates }: { rates: MovingRates }) {
  return (
    <section className="grid gap-8" aria-label="Pricing">
      <div className="grid gap-1">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
          Transparent pricing
        </p>
        <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          Every price, up front.
        </h2>
        <p className="max-w-2xl text-slate-300">
          Deposits are credited toward your approved final price — never an
          extra fee on top. No hidden charges, no surprises after the job.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {MAPS_PACKAGES.map((pkg) => (
          <article
            key={pkg.name}
            className={cn(
              "grid content-start gap-3 rounded-2xl border bg-navy-900 p-6",
              pkg.featured
                ? "border-cyan-500/60 shadow-[0_0_0_1px_rgba(34,211,238,0.25)]"
                : "border-slate-800",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xl font-extrabold uppercase tracking-tight text-slate-50">
                {pkg.name}
              </h3>
              {pkg.featured && (
                <span className="rounded-full bg-cyan-500 px-2.5 py-0.5 text-xs font-extrabold uppercase text-slate-950">
                  Featured
                </span>
              )}
            </div>
            <p className="font-display text-4xl font-extrabold text-cyan-300">
              {pkg.price}
            </p>
            <p className="text-sm font-semibold text-slate-300">{pkg.note}</p>
            <ul className="grid gap-1.5 text-sm text-slate-300">
              {pkg.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <BadgeCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400"
                    aria-hidden
                  />
                  {feature}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p className="-mt-4 text-sm text-slate-400">
        Maps Setup is nationwide. Care Pro is one plan at one price —
        month-to-month, cancel anytime.
      </p>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="grid gap-3">
          <h3 className="font-display text-2xl font-bold tracking-tight text-slate-50">
            Local pricing — Metro Atlanta
          </h3>
          <ul className="grid gap-2 text-slate-300">
            <li>
              <strong className="text-slate-100">Junk Removal:</strong> flat
              quotes from $125 minimum pickup · $249 single room · $349
              partial/half load · $499 three-quarter · $599–$799 full
              unit/estate. Crew labor {formatCents(rates.rate1Cents)}/hr ·{" "}
              {formatCents(rates.rate2Cents)}/hr ·{" "}
              {formatCents(rates.rate3Cents)}/hr, 2-hour minimum on hourly
              labor. Disposal confirmed in your final quote.
            </li>
            <li>
              <strong className="text-slate-100">Moving (labor only):</strong>{" "}
              1 mover {formatCents(rates.rate1Cents)}/hr · 2 movers{" "}
              {formatCents(rates.rate2Cents)}/hr · 3 movers{" "}
              {formatCents(rates.rate3Cents)}/hr
            </li>
            <li>
              <strong className="text-slate-100">Delivery:</strong> custom
              quote by distance, items, and requirements — nothing charged
              until you approve it.
            </li>
            <li>
              <strong className="text-slate-100">Deposit:</strong>{" "}
              {formatCents(rates.depositCents)} for moving and junk pickups,
              due only after you accept your final quote and credited toward
              your total. Deposit terms are confirmed in writing with your
              quote; reschedule 24+ hours before your arrival window.
              Owner-operated; helper/crew subject to availability.
            </li>
          </ul>
          <div className="flex flex-wrap gap-3">
            <Link href="/book?service=junk" className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
              Request Junk Removal Quote
            </Link>
            <Link
              href="/pricing"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "uppercase")}
            >
              Full pricing
            </Link>
          </div>
        </div>
        <QuoteCalculator rates={rates} />
      </div>
    </section>
  );
}
