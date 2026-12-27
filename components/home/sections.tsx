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
    title: "2. Get a flat quote",
    body: "Owner reviews and sends one flat total with disposal included — back same business day, Mon–Sat 8am–8pm ET.",
  },
  {
    icon: Wallet,
    title: "3. Approve + $50 deposit",
    body: "Deposit due only after you approve, paid via the secure link with your quote and credited to your total. Reschedule free 24+ hours ahead.",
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
        Fast turns. Photo proof. Flat quotes.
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
    a: "Flat quotes from $125 minimum pickup, $249 single room, $349 half load, $499 three-quarter, $599–$799 full unit/estate (most full units $649). Final total confirmed from photos, disposal included.",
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
    q: "Is my price locked?",
    a: "Yes. Your written flat quote is your total, disposal included. It only changes if you add items — agreed before we load them.",
  },
  {
    q: "When will you arrive?",
    a: "Your on-time arrival window is confirmed in writing with your quote, Mon–Sat 8am–8pm ET. If we are running behind, you hear from us before your window, not after.",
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
        Owner-operated. Your crew and arrival window are confirmed in your written quote. Your request goes straight to Marquez — no call center.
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
