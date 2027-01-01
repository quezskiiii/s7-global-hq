import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { SITE_URL } from "@/lib/legal";
import type { LocalPage } from "@/lib/local-pages";
import { cn } from "@/lib/utils";

export function localMetadata(page: LocalPage): Metadata {
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    alternates: { canonical: `/${page.slug}` },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      url: `${SITE_URL}/${page.slug}`,
      type: "website",
    },
  };
}

export function LocalPageView({ page }: { page: LocalPage }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${page.title} ${page.highlight}`,
    provider: {
      "@type": "LocalBusiness",
      name: "S7 Global Solutions",
      parentOrganization: { "@type": "Organization", name: "S7 Global LLC" },
      url: SITE_URL,
    },
    url: `${SITE_URL}/${page.slug}`,
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <div className="grid gap-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <section className="grid gap-6 pt-2">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E8B33C]">{page.eyebrow}</p>
        <h1 className="max-w-4xl text-[38px] font-extrabold uppercase leading-[1.05] tracking-tight text-slate-50 sm:text-6xl">
          {page.title} <span className="text-cyan-400">{page.highlight}</span>
        </h1>
        <p className="max-w-3xl text-lg text-slate-300">{page.intro}</p>
        <div className="flex flex-wrap gap-3">
          <Link href={`/book?service=junk&source=${page.slug}`} className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
            {page.ctaLabel}
          </Link>
          <Link href="/pricing" className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "uppercase")}>
            See pricing
          </Link>
        </div>
        <p className="text-sm text-slate-400">Send photos + ZIP. Price agreed before work starts. No surprises.</p>
      </section>

      <section className="grid gap-4" aria-label="Services">
        <h2 className="text-3xl font-bold tracking-tight text-slate-50">Services</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {page.services.map((s) => (
            <article key={s} className="flex items-start gap-3 rounded-2xl border border-slate-800 bg-navy-900 p-6">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" aria-hidden />
              <p className="font-medium text-slate-100">{s}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-2xl border border-cyan-500/30 bg-navy-900 p-6 sm:p-8" aria-label="Pricing">
        <h2 className="text-3xl font-bold tracking-tight text-slate-50">{page.pricingTitle}</h2>
        <p className="max-w-3xl text-slate-300">{page.pricing}</p>
      </section>

      <section className="grid gap-4" aria-label="Frequently asked questions">
        <h2 className="text-3xl font-bold tracking-tight text-slate-50">FAQ</h2>
        <div className="grid gap-4">
          {page.faqs.map((f) => (
            <article key={f.q} className="grid gap-2 rounded-2xl border border-slate-800 bg-navy-900 p-6">
              <h3 className="font-display text-lg font-bold tracking-tight text-slate-50">{f.q}</h3>
              <p className="text-sm text-slate-300">{f.a}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-2xl border border-slate-800 bg-navy-900 p-6 sm:p-8">
        <h2 className="text-3xl font-bold tracking-tight text-slate-50">Request a quote</h2>
        <p className="text-slate-300">Use the booking form — photos, ZIP, timeline. Deposit only after quote approval, credited to total where applicable.</p>
        <div>
          <Link href={`/book?service=junk&source=${page.slug}`} className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
            Start quote request
          </Link>
        </div>
        <p className="text-xs leading-relaxed text-slate-500">{page.note}</p>
      </section>
    </div>
  );
}
