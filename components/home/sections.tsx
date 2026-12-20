import Link from "next/link";
import { ArrowRight, ClipboardCheck, MapPinned, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { FAQS, HOW_STEPS, WHY_POINTS } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function HowItWorks() {
  return (
    <section className="grid gap-4" aria-label="How S7 works">
      <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
        How S7 works
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        {HOW_STEPS.map((step, i) => (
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
      </div>
    </section>
  );
}

export function WhyS7() {
  return (
    <section className="grid gap-4" aria-label="Why S7 Global">
      <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
        Why S7 Global
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {WHY_POINTS.map((point) => (
          <article
            key={point.title}
            className="grid content-start gap-2 rounded-2xl border border-slate-800 bg-navy-900 p-6"
          >
            <ShieldCheck className="h-6 w-6 text-cyan-400" aria-hidden />
            <h3 className="font-display text-lg font-bold tracking-tight text-slate-50">
              {point.title}
            </h3>
            <p className="text-sm text-slate-300">{point.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Proof() {
  return (
    <section
      className="grid gap-4 rounded-2xl border border-slate-800 bg-navy-900 p-6 sm:p-8"
      aria-label="Real work"
    >
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
        Real work / proof
      </p>
      <h2 className="text-3xl font-bold tracking-tight text-slate-50">
        Every job tracked. Every receipt real.
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="grid content-start gap-2">
          <MapPinned className="h-6 w-6 text-cyan-400" aria-hidden />
          <h3 className="font-bold text-slate-100">Listing setups</h3>
          <p className="text-sm text-slate-300">
            Each Maps setup is built by hand — categories, services, photos,
            hours — and verified with Google and Apple before it counts as
            live.
          </p>
        </div>
        <div className="grid content-start gap-2">
          <ClipboardCheck className="h-6 w-6 text-cyan-400" aria-hidden />
          <h3 className="font-bold text-slate-100">Completed moves &amp; pickups</h3>
          <p className="text-sm text-slate-300">
            Local jobs run on the same system: approved by the owner,
            scheduled, and closed out in the customer&apos;s own account.
          </p>
        </div>
        <div className="grid content-start gap-2">
          <ShieldCheck className="h-6 w-6 text-cyan-400" aria-hidden />
          <h3 className="font-bold text-slate-100">Reviews — the honest way</h3>
          <p className="text-sm text-slate-300">
            S7 is owner-run and growing, so this page carries no borrowed
            stars and no stock testimonials. When reviews appear here,
            they&apos;ll be real ones from real customers — that&apos;s the
            standard.
          </p>
        </div>
      </div>
    </section>
  );
}

export function FaqPreview() {
  const items = FAQS.slice(0, 4);
  return (
    <section className="grid gap-4" aria-label="FAQ">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          Straight answers
        </h2>
        <Link
          href="/faq"
          className="inline-flex shrink-0 items-center gap-1 font-semibold text-cyan-300 hover:text-cyan-200"
        >
          All FAQs <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((item) => (
          <article
            key={item.q}
            className="grid content-start gap-1.5 rounded-2xl border border-slate-800 bg-navy-900 p-5"
          >
            <h3 className="font-bold text-slate-100">{item.q}</h3>
            <p className="text-sm text-slate-300">{item.a}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="rounded-2xl border border-cyan-500/30 bg-navy-900 p-8 text-center sm:p-12">
      <h2 className="mx-auto max-w-3xl text-3xl font-extrabold uppercase leading-tight tracking-tight text-slate-50 sm:text-5xl">
        Your next move <span className="text-cyan-400">starts with S7.</span>
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-slate-300">
        One tap. One person. Zero runaround. Your request lands directly
        with Marquez — the owner — who personally approves and runs every
        job.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/book?service=junk" className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
          Book Junk Removal
        </Link>
        <Link
          href="/account"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "uppercase")}
        >
          Track My Request
        </Link>
      </div>
    </section>
  );
}

export function PropertyManagersCta() {
  return (
    <section
      className="grid gap-3 rounded-2xl border border-cyan-500/30 bg-navy-900 p-6 sm:p-8"
      aria-label="Property managers"
    >
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
        Property managers · landlords · realtors
      </p>
      <h2 className="text-3xl font-bold tracking-tight text-slate-50">
        Unit turns with photo proof
      </h2>
      <p className="max-w-3xl text-slate-300">
        Tenant cleanouts, bulk trash, and furniture/appliance removal in
        South Atlanta. Send photos + ZIP for a flat all-in quote with
        disposal confirmed, then close the turn with before/after photos and
        an itemized invoice. Start with one cleanout — recurring turns
        quoted per property.
      </p>
      <div>
        <Link
          href="/property-managers"
          className={cn(buttonVariants({ size: "lg" }), "uppercase")}
        >
          Property manager cleanouts{" "}
          <ArrowRight className="h-5 w-5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
