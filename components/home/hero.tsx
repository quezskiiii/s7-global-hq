import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TRUST_POINTS = [
  "Send photos by DM/email after your request for a flat quote",
  "Disposal fees confirmed before work starts",
  "Owner approves and runs every job",
];

export function Hero() {
  return (
    <section className="grid items-center gap-10 pt-2 lg:grid-cols-2">
      <div className="grid gap-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
          S7 Junk Removal &amp; Cleanouts | South Atlanta · Metro Atlanta
        </p>
        <h1 className="text-[42px] font-extrabold uppercase leading-[1.05] tracking-tight text-slate-50 sm:text-6xl xl:text-[76px]">
          Point at it. <span className="text-cyan-400">We haul it.</span>
          <br />
          Gone.
        </h1>
        <p className="max-w-xl text-lg text-slate-300">
          Junk removal and property cleanouts across South Atlanta and Metro
          Atlanta — furniture, mattresses, appliances, garages, and vacant
          units. Moving labor, delivery, and Maps setup also available.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/book?service=junk" className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
            <Truck className="h-5 w-5" aria-hidden /> Request Junk Removal Quote
          </Link>
          <Link
            href="/book"
            className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "uppercase")}
          >
            <MapPin className="h-5 w-5" aria-hidden /> Moving Labor &amp; More
          </Link>
        </div>
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-400">
          {TRUST_POINTS.map((point) => (
            <li key={point} className="flex items-center gap-1.5">
              <BadgeCheck className="h-4 w-4 text-cyan-400" aria-hidden />
              {point}
            </li>
          ))}
        </ul>
      </div>
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/20">
        <Image
          src="/images/hero-atlanta.jpg"
          alt="Atlanta skyline at blue hour with a moving truck and map pins"
          width={1200}
          height={900}
          priority
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent" />
      </div>
    </section>
  );
}

export function DivisionPanels() {
  return (
    <section className="grid gap-4 md:grid-cols-2" aria-label="Divisions">
      <div className="grid gap-3 rounded-2xl border border-cyan-500/30 bg-navy-900 p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-extrabold uppercase tracking-tight text-slate-50 sm:text-3xl">
            Junk Removal &amp; Cleanouts
          </h2>
          <Badge variant="cyan">Metro Atlanta</Badge>
        </div>
        <p className="text-slate-300">
          Furniture, mattresses, appliances, garage and vacant-unit
          cleanouts — South Atlanta first. Flat quotes from $125, crew
          labor $50/$85/$125/hr, disposal confirmed in your final quote.
          Owner-operated; helper/crew subject to availability. The $50
          deposit is due only after you accept your quote and is credited
          toward your total.
        </p>
        <Link
          href="/book?service=junk"
          className={cn(buttonVariants({ size: "lg" }), "w-fit uppercase")}
        >
          Book a Pickup <ArrowRight className="h-5 w-5" aria-hidden />
        </Link>
      </div>
      <div className="grid gap-3 rounded-2xl border border-slate-700 bg-navy-900 p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-extrabold uppercase tracking-tight text-slate-50 sm:text-3xl">
            Moving, Delivery &amp; Maps
          </h2>
          <Badge>Also Available</Badge>
        </div>
        <p className="text-slate-300">
          Labor-only moving help and delivery across Metro Atlanta, plus
          Google Business Profile and Apple Maps setup for local shops
          nationwide — set up remotely by the owner himself.
        </p>
        <Link
          href="/book"
          className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "w-fit uppercase")}
        >
          Book Local <ArrowRight className="h-5 w-5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
