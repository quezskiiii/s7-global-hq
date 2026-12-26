import Link from "next/link";
import { ArrowUpRight, MapPinned, PackageCheck, Truck } from "lucide-react";

const ADD_ON_SERVICES = [
  {
    title: "Moving labor",
    description: "Need the muscle, not the truck? Get help loading, unloading, and moving household or business items. You provide the truck.",
    detail: "$50 / $85 / $125 per hour by crew size",
    href: "/services/moving",
    icon: Truck,
    label: "Metro Atlanta",
  },
  {
    title: "Local delivery",
    description: "Local item and small-load delivery quoted around the distance, items, access, and timing.",
    detail: "Custom quote before you approve",
    href: "/services/delivery",
    icon: PackageCheck,
    label: "Metro Atlanta",
  },
  {
    title: "Business Maps setup",
    description: "Get your business information set up on Google Business Profile and Apple Maps with remote help.",
    detail: "Full Setup · Basic Listing · Maps Care Pro",
    href: "/services/maps",
    icon: MapPinned,
    label: "Nationwide",
  },
];

export function ServiceCards() {
  return (
    <section id="services" className="scroll-mt-28 grid gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="grid gap-2">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-cyan-300">More ways S7 can help</p>
          <h2 className="font-display text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">One team. Four ways to move forward.</h2>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">Junk removal is our primary local service. Explore moving labor, delivery, and nationwide Maps setup below.</p>
        </div>
        <Link href="/pricing" className="inline-flex w-fit items-center gap-2 text-sm font-bold text-cyan-300 transition hover:text-cyan-100">
          See pricing <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {ADD_ON_SERVICES.map((service) => {
          const Icon = service.icon;
          return (
            <article key={service.title} className="group relative grid content-start gap-5 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#10243a] to-[#091827] p-6 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:shadow-[0_20px_55px_rgba(8,145,178,0.12)]">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-cyan-200">{service.label}</span>
                <Icon className="h-6 w-6 text-cyan-300" aria-hidden />
              </div>
              <div className="grid gap-2">
                <h3 className="font-display text-xl font-extrabold uppercase tracking-tight text-white">{service.title}</h3>
                <p className="text-sm leading-relaxed text-slate-300">{service.description}</p>
              </div>
              <div className="mt-auto flex items-end justify-between gap-3 border-t border-white/10 pt-4">
                <p className="text-xs font-bold text-slate-400">{service.detail}</p>
                <Link href={service.href} aria-label={`Explore ${service.title}`} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/25 bg-cyan-300/10 text-cyan-200 transition group-hover:bg-cyan-300 group-hover:text-[#071426]">
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
