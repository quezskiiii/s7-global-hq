import Link from "next/link";
import { ArrowRight, Car, MapPinned, Package, ShoppingBag, Truck, Users } from "lucide-react";

const ADDONS = [
  { icon: Users, name: "Moving labor", note: "$50/$85/$125 per hr, you rent the truck", href: "/services/moving" },
  { icon: Package, name: "Delivery / courier", note: "Custom quote by distance + items", href: "/services/delivery" },
  { icon: Car, name: "S7 Go rides", note: "Flat-price private rides", href: "https://s7globalmoneygroup.myshopify.com/pages/s7-go-rides" },
  { icon: MapPinned, name: "Maps setup", note: "Google + Apple listing setup, nationwide", href: "/services/maps" },
  { icon: ShoppingBag, name: "Shop / S7 Global Solutions", note: "Websites, Maps, booking setup and S7 products", href: "https://s7globalmoneygroup.myshopify.com" },
];

export function ServiceCards() {
  return (
    <section id="services" className="reveal grid gap-4">
      <div className="grid gap-1">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
          Services
        </p>
        <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          Junk removal is the main event.
        </h2>
      </div>
      <Link
        href="/book?service=junk"
        className="group grid gap-2 rounded-2xl border border-cyan-500/40 bg-navy-900 p-6 transition-transform duration-200 hover:-translate-y-0.5 sm:p-8"
      >
        <Truck className="h-8 w-8 text-cyan-400" aria-hidden />
        <span className="text-2xl font-extrabold text-slate-50 sm:text-3xl">
          Junk Removal &amp; Cleanouts
        </span>
        <span className="max-w-2xl text-slate-300">
          Furniture, appliances, mattresses, garages, vacant units — flat
          quotes from $125, disposal included, photo proof on every job.
        </span>
        <span className="inline-flex items-center gap-1.5 font-bold uppercase text-cyan-300">
          Book a pickup <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </Link>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {ADDONS.map((addon) => (
          <Link
            key={addon.name}
            href={addon.href}
            className="grid content-start gap-1.5 rounded-2xl border border-slate-800 bg-navy-900 p-4 transition-transform duration-200 hover:-translate-y-0.5"
          >
            <addon.icon className="h-5 w-5 text-cyan-400" aria-hidden />
            <span className="font-bold text-slate-100">{addon.name}</span>
            <span className="text-sm text-slate-400">{addon.note}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
