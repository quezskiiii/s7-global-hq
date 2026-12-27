import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, Truck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ZipChecker } from "@/components/zip-checker";

const TRUST = [
  "Flat quote before work starts",
  "Disposal included in your quote",
  "Before/after photo proof",
  "Quote back same business day",
];

export function Hero() {
  return (
    <section className="reveal grid items-center gap-8 pt-2 lg:grid-cols-2">
      <div className="grid gap-5">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
          S7 Global Solutions · Junk Removal &amp; Cleanouts · South Atlanta
        </p>
        <h1 className="text-[42px] font-extrabold leading-[1.02] tracking-tight text-slate-50 sm:text-6xl xl:text-7xl">
          Point at it. <span className="text-cyan-400">We haul it.</span> Gone.
        </h1>
        <p className="max-w-xl text-lg text-slate-300">
          Send photos. Get a flat quote. Pay the $50 deposit only after you
          approve — it counts toward your total.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/book?service=junk" className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
            <Truck className="h-5 w-5" aria-hidden /> Book Junk Removal
          </Link>
          <Link
            href="/book"
            className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "uppercase")}
          >
            <Building2 className="h-5 w-5" aria-hidden /> Moving Labor & More
          </Link>
        </div>
        <ZipChecker />
        <ul className="grid gap-1.5 text-sm text-slate-300 sm:grid-cols-2">
          {TRUST.map((point) => (
            <li key={point} className="flex items-center gap-1.5">
              <BadgeCheck className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden />
              {point}
            </li>
          ))}
        </ul>
        <p className="text-sm text-slate-400">
          Furniture · mattresses · appliances · garages · vacant units.{" "}
          <Link href="/pricing" className="font-semibold text-cyan-300 hover:text-cyan-200">
            See flat pricing <ArrowRight className="inline h-4 w-4" aria-hidden />
          </Link>
        </p>
      </div>
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/20">
        <Image
          src="/main-logo.svg"
          alt="S7 Global Solutions logo"
          width={1200}
          height={900}
          priority
          className="h-64 w-full object-contain p-10 sm:h-80 lg:h-full"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent" />
        <p className="absolute bottom-4 left-4 rounded-full border border-cyan-500/40 bg-navy-950/80 px-4 py-1.5 text-sm font-bold text-slate-100">
          Flat quotes from $125
        </p>
      </div>
    </section>
  );
}
