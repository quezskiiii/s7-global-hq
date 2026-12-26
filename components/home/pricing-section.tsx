import Link from "next/link";
import type { MovingRates } from "@/lib/pricing";
import { cn, formatCents } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export function PricingSection({ rates }: { rates: MovingRates }) {
  const crews = [
    { label: "1 mover", amount: rates.rate1Cents, note: "One-person crew" },
    { label: "2 movers", amount: rates.rate2Cents, note: "Two-person crew" },
    { label: "3 movers", amount: rates.rate3Cents, note: "Three-person crew" },
  ];

  return (
    <section id="pricing" className="scroll-mt-28 grid gap-6">
      <div className="grid gap-3">
        <p className="text-xs font-black uppercase tracking-[0.24em] text-cyan-300">Straightforward crew rates</p>
        <h2 className="font-display text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">Know the rate before you book.</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Junk removal and moving labor use the same hourly crew rates. Junk removal has a 2-hour minimum; moving labor is billed by the time worked.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {crews.map((crew, index) => (
          <article key={crew.label} className={cn("relative grid content-start gap-3 overflow-hidden rounded-2xl border bg-[#0d2034] p-6", index === 1 ? "border-cyan-300/50 shadow-[0_16px_45px_rgba(34,211,238,0.10)]" : "border-white/10")}>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-200">{crew.note}</p>
            <h3 className="font-display text-2xl font-black uppercase text-white">{crew.label}</h3>
            <p className="font-display text-5xl font-black tracking-tight text-cyan-300">{formatCents(crew.amount)}<span className="ml-1 text-sm font-bold text-slate-400">/ hour</span></p>
          </article>
        ))}
      </div>

      <div className="grid gap-4 rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.06] p-6 md:grid-cols-[1fr_auto] md:items-center">
        <div className="grid gap-2">
          <h3 className="font-display text-xl font-extrabold uppercase text-white">Your booking deposit</h3>
          <p className="text-sm leading-relaxed text-slate-300">
            {formatCents(rates.depositCents)} due only after you accept the final quote. It is credited toward your total.
          </p>
          <p className="text-xs leading-relaxed text-slate-400">
            Disposal and dump fees for junk removal are confirmed separately with you before work begins; they are not part of the hourly labor estimate. Moving labor is labor-only — you provide the truck.
          </p>
        </div>
        <Link href="/book?service=junk" className={cn(buttonVariants({ size: "lg" }), "whitespace-nowrap uppercase")}>
          Request a junk quote
        </Link>
      </div>
    </section>
  );
}
