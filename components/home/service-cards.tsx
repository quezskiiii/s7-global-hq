import Link from "next/link";
import { ArrowUpRight, MapPinned, PackageCheck, Truck } from "lucide-react";

const ADD_ONS = [
  {
    title: "Moving labor",
    description: "Need hands for loading or unloading? Book labor-only help and provide the truck.",
    detail: "$50 / $85 / $125 per hour by crew size",
    href: "/services/moving",
    icon: Truck,
    number: "01",
  },
  {
    title: "Local delivery",
    description: "Furniture, bulky items, and local drop-offs across Metro Atlanta. Every delivery is custom-quoted.",
    detail: "Custom quote · Metro Atlanta",
    href: "/services/delivery",
    icon: PackageCheck,
    number: "02",
  },
  {
    title: "Business maps setup",
    description: "Get your local business details set up across Google Business Profile and Apple Maps.",
    detail: "Remote setup · Nationwide",
    href: "/services/maps",
    icon: MapPinned,
    number: "03",
  },
];

export function ServiceCards() {
  return (
    <section id="services" className="scroll-mt-28">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-cyan-300">One brand. Four ways to move forward.</p>
          <h2 className="mt-2 font-display text-3xl font-black tracking-tight text-white sm:text-4xl">More ways S7 gets it done.</h2>
        </div>
        <p className="max-w-md text-sm leading-6 text-slate-400">Junk removal is the local focus. Moving labor and delivery round out the Atlanta service lineup; maps setup is available nationwide.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {ADD_ONS.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.number} href={item.href} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#112b43] to-[#0a1929] p-6 transition duration-200 hover:-translate-y-1 hover:border-cyan-200/35 hover:shadow-[0_18px_45px_rgba(0,0,0,0.22)]">
              <div className="flex items-start justify-between">
                <span className="rounded-xl border border-cyan-200/15 bg-cyan-300/10 p-3 text-cyan-200"><Icon className="h-5 w-5" /></span>
                <span className="font-display text-sm font-black tracking-widest text-slate-600">{item.number}</span>
              </div>
              <h3 className="mt-6 text-xl font-extrabold text-white">{item.title}</h3>
              <p className="mt-2 min-h-[4.5rem] text-sm leading-6 text-slate-400">{item.description}</p>
              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-xs font-bold text-cyan-100">{item.detail}</span>
                <ArrowUpRight className="h-4 w-4 text-cyan-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
