import Link from "next/link";
import type { MovingRates } from "@/lib/pricing";
import { formatCents } from "@/lib/utils";

export function PricingSection({ rates }: { rates: MovingRates }) {
  const crews = [
    { name: "1 mover", rate: rates.rate1Cents, detail: "One person for focused lifting and loading." },
    { name: "2 movers", rate: rates.rate2Cents, detail: "A two-person crew for larger jobs." },
    { name: "3 movers", rate: rates.rate3Cents, detail: "A three-person crew when the job needs more hands." },
  ];

  return (
    <section id="pricing" className="scroll-mt-28 rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-[#10283e] via-[#0c2033] to-[#081625] p-6 sm:p-9">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-cyan-300">Straightforward crew rates</p>
          <h2 className="mt-2 font-display text-3xl font-black tracking-tight text-white sm:text-4xl">Know the labor rate before you book.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">The same hourly crew rates apply to junk removal and moving labor. Junk removal has a 2-hour minimum; moving labor is billed by the time worked.</p>
        </div>
        <div className="rounded-xl border border-cyan-200/15 bg-cyan-300/10 px-4 py-3 text-sm text-cyan-100">
          <span className="block text-[9px] font-black uppercase tracking-[0.18em] text-cyan-200/70">Booking deposit</span>
          <span className="mt-1 block text-2xl font-black">{formatCents(rates.depositCents)}</span>
          <span className="text-xs text-cyan-100/70">Credited toward your total</span>
        </div>
      </div>
      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        {crews.map((crew, index) => (
          <div key={crew.name} className={`rounded-2xl border p-5 ${index === 1 ? "border-cyan-200/35 bg-cyan-300/[0.08]" : "border-white/10 bg-white/[0.035]"}`}>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{crew.name}</p>
            <p className="mt-2 font-display text-3xl font-black text-white">{formatCents(crew.rate)}<span className="ml-1 text-sm font-semibold text-slate-400">/hr</span></p>
            <p className="mt-2 text-xs leading-5 text-slate-400">{crew.detail}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-3 rounded-xl border border-white/10 bg-[#061321]/55 p-4 text-sm leading-6 text-slate-300 sm:grid-cols-2">
        <p><strong className="text-white">Junk removal:</strong> 2-hour minimum. Disposal and dump fees are confirmed separately with you before work begins; they are not part of the hourly labor estimate.</p>
        <p><strong className="text-white">Moving labor:</strong> customer supplies the truck. Your deposit is due only after you accept the quote and is credited toward the total.</p>
      </div>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Link href="/book?service=junk" className="inline-flex items-center justify-center rounded-xl bg-cyan-300 px-5 py-3 text-sm font-black text-[#061321] transition hover:bg-cyan-200">Request junk removal</Link>
        <Link href="/book?service=moving" className="inline-flex items-center justify-center rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-white transition hover:border-cyan-200/40 hover:bg-white/[0.05]">Book moving labor</Link>
      </div>
    </section>
  );
}
