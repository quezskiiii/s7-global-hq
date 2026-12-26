import Link from "next/link";
import { ArrowLeft, BadgeCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { MAPS_PACKAGES, type ServiceInfo } from "@/lib/catalog";
import { THIRD_PARTY_DISCLOSURE } from "@/lib/disclosure";
import type { MovingRates } from "@/lib/pricing";
import { cn, formatCents } from "@/lib/utils";

export function ServiceDetail({
  service,
  rates,
}: {
  service: ServiceInfo;
  rates: MovingRates;
}) {
  const local = service.division === "local";
  return (
    <div className="grid gap-10">
      <Link
        href="/#services"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> All services
      </Link>

      <section className="relative overflow-hidden rounded-2xl border border-slate-800">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(34,211,238,0.2),transparent_34%),linear-gradient(135deg,#12334d,#081626_72%)]" />
        <svg aria-hidden viewBox="0 0 900 360" className="absolute bottom-0 right-0 h-full w-[78%] opacity-35" preserveAspectRatio="xMidYMax meet">
          <g fill="#1d5977" stroke="#5bc9e5" strokeOpacity=".45" strokeWidth="2">
            <path d="M30 360V170h85v190M125 360V115h92v245M230 360V205h70v155M315 360V90h100v270M430 360V155h76v205M525 360V70h112v290M650 360V180h86v180M750 360V125h112v235" />
          </g>
          <path d="M0 360H900" stroke="#67e8f9" strokeWidth="3" strokeOpacity=".5" />
        </svg>
        <div aria-hidden className="absolute right-8 top-8 rounded-2xl border border-cyan-200/20 bg-[#071426]/70 px-5 py-4 backdrop-blur">
          <p className="font-display text-4xl font-black tracking-tight text-cyan-200">S7</p>
          <p className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-slate-300">Maps &amp; Moving</p>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 grid gap-2 p-6 sm:p-8">
          <Badge
            variant={service.division === "maps" ? "cyan" : "default"}
            className="w-fit"
          >
            {service.coverage}
          </Badge>
          <h1 className="text-4xl font-extrabold uppercase tracking-tight text-slate-50 sm:text-5xl">
            {service.name}
          </h1>
          <p className="max-w-2xl text-lg text-slate-200">{service.blurb}</p>
        </div>
      </section>

      <section className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div className="grid gap-6">
          <p className="text-lg text-slate-300">{service.detail}</p>
          <div className="grid gap-2">
            <h2 className="font-display text-xl font-bold uppercase tracking-tight text-slate-50">
              What&apos;s included
            </h2>
            <ul className="grid gap-2 text-slate-300">
              {service.includes.map((item) => (
                <li key={item} className="flex gap-2">
                  <BadgeCheck
                    className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400"
                    aria-hidden
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          {local && service.slug !== "delivery" && (
            <div className="grid gap-2">
              <h2 className="font-display text-xl font-bold uppercase tracking-tight text-slate-50">
                Crew rates
              </h2>
              <ul className="grid gap-1.5 text-slate-300">
                <li>1 person — {formatCents(rates.rate1Cents)}/hr</li>
                <li>2 people — {formatCents(rates.rate2Cents)}/hr</li>
                <li>3 people — {formatCents(rates.rate3Cents)}/hr</li>
                <li>
                  Owner-operated; helper/crew size subject to availability
                  and job approval
                </li>
                <li>
                  {formatCents(rates.depositCents)} deposit due only after
                  you accept your final quote — credited toward your total.
                  Deposit terms are confirmed in writing with your quote;
                  reschedule 24+ hours before your arrival window
                </li>
                {service.slug === "junk" && (
                  <>
                    <li>2-hour minimum for junk removal</li>
                    <li>Disposal and dump fees are confirmed separately with you before work begins</li>
                  </>
                )}
                {service.slug === "moving" && (
                  <li>Labor only — you provide the truck</li>
                )}
              </ul>
            </div>
          )}
        </div>

        <aside className="grid content-start gap-3 rounded-2xl border border-cyan-500/30 bg-navy-900 p-6">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
            {service.coverage}
          </p>
          <p className="font-display text-3xl font-extrabold text-slate-50">
            {service.priceLabel}
          </p>
          <p className="text-sm text-slate-300">
            {service.slug === "maps"
              ? "Pay $125 to start on Full Setup. Remaining $125 when live. Deposits are credited toward your final price."
              : service.slug === "delivery"
                ? "Custom quote by distance, items, and requirements. Nothing is charged until you approve the quote."
                : service.slug === "junk"
              ? `Request first — the owner confirms the crew rate and job scope. The ${formatCents(rates.depositCents)} deposit is due only after you accept the quote and is credited toward your total. Disposal and dump fees are confirmed separately before work begins.`
              : `Request first — the owner reviews the job and confirms the quote. The ${formatCents(rates.depositCents)} deposit is due only after you accept it and is credited toward your total. Reschedule 24+ hours before your arrival window.`}
          </p>
          <Link
            href={service.ctaHref}
            className={cn(buttonVariants({ size: "lg" }), "uppercase")}
          >
            {service.ctaLabel}
          </Link>
          <Link
            href="/account"
            className={cn(buttonVariants({ variant: "outline" }), "uppercase")}
          >
            Track My Request
          </Link>
        </aside>
      </section>

      {service.slug === "maps" && (
        <section className="grid gap-4">
          <h2 className="text-3xl font-bold tracking-tight text-slate-50">
            Maps packages
          </h2>
          <div className="grid gap-4 lg:grid-cols-3">
            {MAPS_PACKAGES.map((pkg) => (
              <article
                key={pkg.name}
                className={cn(
                  "grid content-start gap-3 rounded-2xl border bg-navy-900 p-6",
                  pkg.featured ? "border-cyan-500/60" : "border-slate-800",
                )}
              >
                <h3 className="font-display text-xl font-extrabold uppercase tracking-tight text-slate-50">
                  {pkg.name}
                </h3>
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
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6">
            <h3 className="font-display text-lg font-extrabold uppercase tracking-tight text-slate-50">
              How listing services work
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {THIRD_PARTY_DISCLOSURE}
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
