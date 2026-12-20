import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PM_DOCS, PM_FAQS, PM_TIERS } from "@/lib/property-managers";
import { cn } from "@/lib/utils";

export const PM_BOOK_HREF = "/book?service=junk&source=property-managers";

/** Pricing, documentation, FAQ, and final CTA for /property-managers. */
export function PropertyManagerSections() {
  return (
    <>
      {/* Pricing */}
      <section
        className="grid gap-4 rounded-2xl border border-slate-800 bg-navy-900 p-6 sm:p-8"
        aria-label="Pricing reference"
      >
        <h2 className="text-3xl font-bold tracking-tight text-slate-50">
          Pricing reference
        </h2>
        <p className="max-w-3xl text-sm text-slate-300">
          Flat quotes from photos — disposal confirmed inside your final
          quote, so the number you approve is the number you pay for the
          quoted scope. Stairs, long carries, heavy items, and rush timing
          are priced into the quote when disclosed or visible in photos.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {PM_TIERS.map((t) => (
            <div
              key={t.label}
              className="grid content-start gap-1 rounded-xl border border-slate-800 bg-navy-950 p-4"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                {t.label}
              </p>
              <p className="font-display text-2xl font-extrabold text-cyan-400">
                {t.price}
              </p>
            </div>
          ))}
        </div>
        <ul className="grid gap-2 text-sm text-slate-300">
          <li>
            Crew labor: $50/hr (1 person) · $85/hr (2 people) · $125/hr (3
            people), 2-hour minimum on hourly labor. Helper/crew size subject
            to availability and job approval.
          </li>
          <li>
            $50 deposit due only after you accept your final quote, credited
            toward your total. Balance due on completion — Cash, Cash App, or
            Venmo.
          </li>
          <li>
            Recurring turns and multi-unit volume are quoted per property —
            unit size, frequency, and access set the price.
          </li>
        </ul>
      </section>

      {/* Documentation */}
      <section className="grid gap-4" aria-label="Documentation">
        <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          Documentation your file can use
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {PM_DOCS.map((d) => (
            <article
              key={d.title}
              className="grid content-start gap-2 rounded-2xl border border-slate-800 bg-navy-900 p-6"
            >
              <d.icon className="h-6 w-6 text-cyan-400" aria-hidden />
              <h3 className="font-display text-lg font-bold tracking-tight text-slate-50">
                {d.title}
              </h3>
              <p className="text-sm text-slate-300">{d.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="grid gap-4" aria-label="Property manager FAQ">
        <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          Manager FAQ
        </h2>
        <div className="grid gap-3">
          {PM_FAQS.map((f) => (
            <details
              key={f.q}
              className="rounded-2xl border border-slate-800 bg-navy-900 p-5"
            >
              <summary className="cursor-pointer font-bold text-slate-100">
                {f.q}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {f.a}
              </p>
            </details>
          ))}
        </div>
        <p className="text-sm text-slate-400">
          Full details:{" "}
          <Link href="/terms" className="text-cyan-300 hover:text-cyan-200">
            Terms of Service
          </Link>
          ,{" "}
          <Link href="/waiver" className="text-cyan-300 hover:text-cyan-200">
            Removal Authorization
          </Link>
          ,{" "}
          <Link
            href="/cancellation"
            className="text-cyan-300 hover:text-cyan-200"
          >
            Cancellation &amp; Rescheduling
          </Link>
          ,{" "}
          <Link href="/privacy" className="text-cyan-300 hover:text-cyan-200">
            Privacy Policy
          </Link>
          .
        </p>
      </section>

      {/* Final CTA */}
      <section className="grid gap-4 rounded-2xl border border-cyan-500/30 bg-navy-900 p-6 text-center sm:p-10">
        <h2 className="text-3xl font-extrabold uppercase tracking-tight text-slate-50">
          One unit. One quote. <span className="text-cyan-400">Photo proof.</span>
        </h2>
        <p className="mx-auto max-w-2xl text-slate-300">
          Send photos and the ZIP of your next turn. You get a flat all-in
          quote in writing, before/after documentation, and an itemized
          invoice — or an honest no if we cannot hit your date.
        </p>
        <div>
          <Link
            href={PM_BOOK_HREF}
            className={cn(buttonVariants({ size: "lg" }), "uppercase")}
          >
            Request a cleanout quote <ArrowRight className="h-5 w-5" aria-hidden />
          </Link>
        </div>
        <p className="text-xs text-slate-500">
          S7 Maps &amp; Moving (S7 Global LLC) · Owner-operated · South
          Atlanta, Georgia · Requests reviewed by the owner during business
          hours.
        </p>
      </section>
    </>
  );
}
