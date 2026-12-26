import Link from "next/link";
import { ArrowRight, Camera, ClipboardCheck, Wallet } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    icon: Camera,
    title: "1. Send photos + ZIP",
    body: "Upload up to 10 photos of what needs to go. Two minutes, no phone tag.",
  },
  {
    icon: ClipboardCheck,
    title: "2. Confirm the labor estimate",
    body: "Owner reviews the request and confirms the labor estimate. Disposal and dump fees are discussed separately with you before work begins.",
  },
  {
    icon: Wallet,
    title: "3. Approve + $50 deposit",
    body: "The $50 deposit is due only after you accept the estimate and is credited toward your total. Disposal and dump fees are confirmed separately before work begins.",
  },
];

export function HowItWorks() {
  return (
    <section className="reveal grid gap-4" aria-label="How junk removal works">
      <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
        How it works
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        {STEPS.map((step) => (
          <article
            key={step.title}
            className="grid content-start gap-2 rounded-2xl border border-slate-800 bg-navy-900 p-6 transition-transform duration-200 hover:-translate-y-0.5"
          >
            <step.icon className="h-7 w-7 text-cyan-400" aria-hidden />
            <h3 className="text-lg font-bold text-slate-50">{step.title}</h3>
            <p className="text-sm text-slate-300">{step.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function PropertyManagersCta() {
  return (
    <section
      className="reveal grid gap-3 rounded-2xl border border-cyan-500/30 bg-navy-900 p-6 sm:p-8"
      aria-label="Property managers"
    >
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
        Property managers · landlords · realtors
      </p>
      <h2 className="text-3xl font-bold tracking-tight text-slate-50">
        Clear hourly rates. Straightforward booking. Direct communication.
      </h2>
      <p className="max-w-3xl text-slate-300">
        Tenant cleanouts, bulk trash, and furniture/appliance removal in South
        Atlanta. Start with one cleanout — recurring turns quoted per property.
        Insurance and vendor documents available on request as coverage is
        finalized.
      </p>
      <div>
        <Link href="/property-managers" className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
          Property manager cleanouts <ArrowRight className="h-5 w-5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: "How much does junk removal cost?",
    a: "Junk removal is billed hourly by crew size: $50/hr for 1 mover, $85/hr for 2 movers, or $125/hr for 3 movers, with a 2-hour minimum. A $50 deposit is due after you accept the quote and is credited toward your total. Disposal and dump fees are confirmed separately before work begins.",
  },
  {
    q: "When do I pay the deposit?",
    a: "Only after you accept your final quote. The $50 deposit is credited toward your total — never an extra fee. Reschedule 24+ hours before your window.",
  },
  {
    q: "What areas do you serve?",
    a: "South Atlanta first — College Park, East Point, Hapeville, South Fulton, Cascade/SW Atlanta — then Metro Atlanta. Enter your ZIP when booking; out-of-area requests are flagged for review.",
  },
  {
    q: "What can't you take?",
    a: "No hazardous waste — chemicals, fuel, paint, asbestos, or medical waste. Everything else: furniture, mattresses, appliances, garage and unit cleanouts.",
  },
];

export function FaqPreview() {
  return (
    <section className="reveal grid gap-4" aria-label="FAQ">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          Straight answers
        </h2>
        <Link href="/faq" className="inline-flex shrink-0 items-center gap-1 font-semibold text-cyan-300 hover:text-cyan-200">
          All FAQs <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {FAQS.map((item) => (
          <article key={item.q} className="grid content-start gap-1.5 rounded-2xl border border-slate-800 bg-navy-900 p-5">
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
    <section className="reveal rounded-2xl border border-cyan-500/30 bg-navy-900 p-8 text-center sm:p-12">
      <h2 className="mx-auto max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-slate-50 sm:text-5xl">
        Ready when you are. <span className="text-cyan-400">Send the photos.</span>
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-slate-300">
        Owner-operated. Helper/crew subject to availability. Your request goes
        straight to Marquez — no call center.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/book?service=junk" className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
          Book Junk Removal
        </Link>
        <Link href="/pricing" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "uppercase")}>
          See Pricing
        </Link>
      </div>
    </section>
  );
}
