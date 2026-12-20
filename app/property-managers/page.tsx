import type { Metadata } from "next";
import Link from "next/link";
import { Building2, KeyRound, Trash2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  PM_BOOK_HREF,
  PropertyManagerSections,
} from "@/components/property-manager-sections";
import { SITE_URL } from "@/lib/legal";
import { PM_SERVICES, PM_STEPS } from "@/lib/property-managers";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title:
    "Property Manager Cleanouts & Unit Turns — South Atlanta | S7 Maps & Moving",
  description:
    "Unit turnovers, tenant cleanouts, bulk trash, and furniture/appliance removal for Atlanta property managers, landlords, and realtors. Photo quotes, flat all-in pricing with disposal confirmed, before/after photo documentation, and itemized invoices. South Atlanta focus.",
  alternates: { canonical: "/property-managers" },
  openGraph: {
    title: "Property Manager Cleanouts & Unit Turns — S7 Maps & Moving",
    description:
      "Send photos + ZIP, get a flat all-in quote with disposal confirmed, and close the turn with before/after photos and an itemized invoice.",
    url: `${SITE_URL}/property-managers`,
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Property Manager Cleanouts & Unit Turns",
  serviceType: "Junk removal and property cleanouts",
  provider: {
    "@type": "LocalBusiness",
    name: "S7 Maps & Moving",
    parentOrganization: { "@type": "Organization", name: "S7 Global LLC" },
    url: SITE_URL,
    areaServed: [
      "College Park, GA",
      "East Point, GA",
      "Hapeville, GA",
      "South Fulton, GA",
      "Atlanta, GA",
      "Decatur, GA",
    ],
  },
  areaServed: "South Atlanta, Georgia",
  url: `${SITE_URL}/property-managers`,
  offers: {
    "@type": "Offer",
    priceCurrency: "USD",
    price: "125",
    description:
      "Flat junk removal quotes from $125 minimum pickup; final all-in quote with disposal confirmed before work starts.",
  },
};

export default function PropertyManagersPage() {
  return (
    <div className="grid gap-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className="grid gap-6 pt-2">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
          For property managers · landlords · realtors
        </p>
        <h1 className="max-w-4xl text-[38px] font-extrabold uppercase leading-[1.05] tracking-tight text-slate-50 sm:text-6xl">
          Fast turns. <span className="text-cyan-400">Photo proof.</span>{" "}
          Flat quotes.
        </h1>
        <p className="max-w-3xl text-lg text-slate-300">
          Unit turnovers, eviction and tenant cleanouts, bulk trash, and
          furniture/appliance removal across South Atlanta — College Park,
          East Point, Hapeville, South Fulton, 30331, Cascade, and SW
          Atlanta, plus Decatur and East Atlanta for manager work.
          Owner-operated by S7 Global LLC: the person who quotes your turn is
          the person who runs it.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href={PM_BOOK_HREF}
            className={cn(buttonVariants({ size: "lg" }), "uppercase")}
          >
            <Building2 className="h-5 w-5" aria-hidden /> Request a cleanout
            quote
          </Link>
          <Link
            href="/terms"
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "uppercase",
            )}
          >
            How terms work
          </Link>
        </div>
        <p className="text-sm text-slate-400">
          Send photos + ZIP for a flat all-in quote with disposal confirmed.
          A request is not a confirmed appointment — the owner reviews and
          approves every job before anything is scheduled.
        </p>
      </section>

      {/* Services */}
      <section className="grid gap-4" aria-label="Cleanout services">
        <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          What we clear
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PM_SERVICES.map((s) => (
            <article
              key={s.title}
              className="grid content-start gap-2 rounded-2xl border border-slate-800 bg-navy-900 p-6"
            >
              <Trash2 className="h-6 w-6 text-cyan-400" aria-hidden />
              <h3 className="font-display text-lg font-bold tracking-tight text-slate-50">
                {s.title}
              </h3>
              <p className="text-sm text-slate-300">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="grid gap-4" aria-label="How it works">
        <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          How a turn runs
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PM_STEPS.map((step, i) => (
            <article
              key={step.title}
              className="grid content-start gap-2 rounded-2xl border border-slate-800 bg-navy-900 p-6"
            >
              <span className="font-display text-4xl font-extrabold text-cyan-400">
                {i + 1}
              </span>
              <h3 className="font-display text-lg font-bold uppercase tracking-tight text-slate-50">
                {step.title}
              </h3>
              <p className="text-sm text-slate-300">{step.body}</p>
            </article>
          ))}
          <article className="grid content-start gap-2 rounded-2xl border border-cyan-500/30 bg-navy-900 p-6">
            <KeyRound className="h-6 w-6 text-cyan-400" aria-hidden />
            <h3 className="font-display text-lg font-bold uppercase tracking-tight text-slate-50">
              Start with one cleanout
            </h3>
            <p className="text-sm text-slate-300">
              No contract to start. Run one unit turn, judge the timing,
              photos, and invoice against your current vendor, then set up
              recurring turns if it earns it. Priority scheduling for
              recurring properties, subject to availability.
            </p>
          </article>
        </div>
      </section>

      <PropertyManagerSections />
    </div>
  );
}
