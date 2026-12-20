import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SERVICES } from "@/lib/catalog";

export function ServiceCards() {
  return (
    <section id="services" className="grid gap-4">
      <div className="grid gap-1">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
          Services
        </p>
        <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          Junk removal first. Four services, one standard.
        </h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {SERVICES.map((service) => (
          <article
            key={service.slug}
            className="group relative overflow-hidden rounded-2xl border border-slate-800"
          >
            <Image
              src={service.image}
              alt={service.name}
              width={900}
              height={560}
              className="h-64 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] sm:h-72"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/55 to-navy-950/10" />
            <div className="absolute inset-x-0 bottom-0 grid gap-2 p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-2xl font-extrabold uppercase tracking-tight text-slate-50">
                  {service.name}
                </h3>
                <Badge variant={service.division === "maps" ? "cyan" : "default"}>
                  {service.coverage}
                </Badge>
              </div>
              <p className="text-sm text-slate-300">{service.blurb}</p>
              <div className="mt-1 flex items-center justify-between gap-3">
                <span className="text-lg font-extrabold text-cyan-300">
                  {service.priceLabel}
                </span>
                <Link
                  href={service.ctaHref}
                  className="inline-flex items-center gap-1.5 rounded-md bg-cyan-500 px-4 py-2.5 text-sm font-bold uppercase text-slate-950 transition-colors hover:bg-cyan-400"
                >
                  {service.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
