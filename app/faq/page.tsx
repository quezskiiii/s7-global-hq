import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { FAQS } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "FAQ — S7 Maps & Moving",
  description:
    "Straight answers on pricing, deposits, coverage areas, booking, verification, and scheduling for S7 Maps & Moving.",
};

export default function FaqPage() {
  return (
    <div className="grid gap-10">
      <div className="grid gap-2">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
          FAQ
        </p>
        <h1 className="text-4xl font-extrabold uppercase tracking-tight text-slate-50 sm:text-5xl">
          Straight answers
        </h1>
        <p className="max-w-2xl text-lg text-slate-300">
          Pricing, deposits, locations, booking, verification, scheduling —
          the questions every customer asks, answered the same way every
          time.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {FAQS.map((item) => (
          <article
            key={item.q}
            className="grid content-start gap-1.5 rounded-2xl border border-slate-800 bg-navy-900 p-5"
          >
            <h2 className="font-bold text-slate-100">{item.q}</h2>
            <p className="text-sm text-slate-300">{item.a}</p>
          </article>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-slate-300">Still deciding?</p>
        <Link href="/book?service=junk" className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
          Book Junk Removal
        </Link>
      </div>
    </div>
  );
}
