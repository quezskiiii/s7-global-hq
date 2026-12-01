import Link from "next/link";
import {
  BadgeCheck,
  MapPin,
  Sparkles,
  Trash2,
  Truck,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DiscordLink } from "@/components/discord-link";
import { QuoteCalculator } from "@/components/quote-calculator";
import { MAPS_PRICES } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";
import { cn, formatCents } from "@/lib/utils";

export const dynamic = "force-dynamic";

const MAPS_ROWS: Array<{ name: string; price: string; detail: string }> = [
  {
    name: "Full Setup",
    price: `${formatCents(MAPS_PRICES.fullTotal)}`,
    detail: "$125 deposit to start, $125 when your listing is live. Includes: Google Business Profile + Apple Maps built for you — categories, services, photos, hours — with verification handled start to finish.",
  },
  {
    name: "Basic Listing",
    price: `${formatCents(MAPS_PRICES.basicTotal)}`,
    detail: "Due when live. Includes: your core listing claimed and corrected on Google + Apple Maps — right name, pin, hours, and contact route.",
  },
  {
    name: "Maps Care",
    price: `${formatCents(MAPS_PRICES.careMonthly)}/mo`,
    detail: "Includes: monthly updates, review replies, photo refreshes, and listing protection.",
  },
  {
    name: "Maps Care Pro",
    price: `${formatCents(MAPS_PRICES.careProMonthly)}/mo`,
    detail: "Includes: everything in Care plus monthly posts, Q&A seeding, and priority changes.",
  },
];

const TRUST_POINTS = [
  "Owner approves every order",
  "Live status tracking in your account",
  "Care plans month-to-month — cancel anytime",
];

export default async function HomePage() {
  const settings = await getSettings();
  const rates = {
    rate1Cents: settings.rate1Cents,
    rate2Cents: settings.rate2Cents,
    rate3Cents: settings.rate3Cents,
    depositCents: settings.depositCents,
  };

  return (
    <div className="grid gap-14">
      <section className="grid gap-6 pt-4 text-center">
        <div className="flex justify-center">
          <Badge variant="cyan">S7 Global · Atlanta</Badge>
        </div>
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
          Get found first.
          <br />
          <span className="text-lime-400">Get moved fast.</span>
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-slate-300">
          S7 puts your shop on Google and Apple Maps the right way — for
          local shops nationwide, set up remotely by the owner himself.
          When it&apos;s time to move here in Metro Atlanta, our crew
          brings the muscle while you bring the truck — with every order
          tracked live from your account.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/intake" className={cn(buttonVariants({ size: "lg" }))}>
            <MapPin className="h-5 w-5" aria-hidden /> Get on the Map
          </Link>
          <Link
            href="/book"
            className={cn(buttonVariants({ variant: "secondary", size: "lg" }))}
          >
            <Truck className="h-5 w-5" aria-hidden /> Book My Crew
          </Link>
          <Link
            href="/account"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            Track My Request
          </Link>
        </div>
        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm text-slate-400">
          {TRUST_POINTS.map((point) => (
            <li key={point} className="flex items-center gap-1.5">
              <BadgeCheck className="h-4 w-4 text-lime-400" aria-hidden />
              {point}
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-cyan-400" aria-hidden /> Maps Setup
            </CardTitle>
            <CardDescription>
              For local shops nationwide that customers can&apos;t find — or
              find with the wrong hours, wrong pin, or a competitor&apos;s
              name. Set up remotely, wherever your shop is.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm text-slate-300">
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> Google Business Profile claimed, built, and verified</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> Apple Maps listing to match</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> Categories, services, photos, and hours done for you</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> Care plans keep it accurate month after month</p>
            <DiscordLink division="maps" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-lime-400" aria-hidden /> Moving — Labor Only
            </CardTitle>
            <CardDescription>
              You rent the truck, we do the heavy lifting: loading, unloading,
              and in-home moves.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm text-slate-300">
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> 1 mover — {formatCents(settings.rate1Cents)}/hr</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> 2 movers — {formatCents(settings.rate2Cents)}/hr</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> 3 movers — {formatCents(settings.rate3Cents)}/hr</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> {formatCents(settings.depositCents)} deposit locks your date</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> Furniture, appliances, storage units, load &amp; unload</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> Included: loading, unloading &amp; in-home placement — you bring the truck, we bring the muscle</p>
            <DiscordLink division="moving" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-cyan-400" aria-hidden /> Junk Removal
            </CardTitle>
            <CardDescription>
              Point at what needs to go — we load it and haul it away across
              Metro Atlanta.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm text-slate-300">
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> Furniture, appliances, and mattresses</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> Garage, attic, and yard-debris cleanouts</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> Eviction and move-out cleanouts</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> Construction debris loading</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> Same crew rates — 1 person {formatCents(settings.rate1Cents)}/hr, 2 for {formatCents(settings.rate2Cents)}/hr, 3 for {formatCents(settings.rate3Cents)}/hr, 2-hour minimum</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> {formatCents(settings.depositCents)} deposit locks your pickup; disposal fees confirmed with you before work starts — never buried</p>
            <p className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-lime-400" aria-hidden /> Included: lifting, loading &amp; hauling away — we take it from where it sits</p>
            <Link
              href="/book?service=junk"
              className={cn(buttonVariants({ variant: "secondary" }), "mt-2 w-fit")}
            >
              Book a pickup
            </Link>
            <DiscordLink division="junk" />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4">
        <h2 className="text-2xl font-bold">Simple Maps pricing</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {MAPS_ROWS.map((row) => (
            <Card key={row.name}>
              <CardHeader>
                <CardTitle className="flex items-baseline justify-between">
                  {row.name}
                  <span className="text-lime-300">{row.price}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-300">{row.detail}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-sm text-slate-400">
          No long contracts on setup. Care plans are month-to-month — cancel
          anytime.
        </p>
      </section>

      <section className="grid items-start gap-4 md:grid-cols-2">
        <div className="grid gap-3">
          <h2 className="text-2xl font-bold">Crew pricing — no surprises</h2>
          <p className="text-slate-300">
            Straight hourly labor for moving and junk removal, priced before
            you book. The {formatCents(settings.depositCents)} booking deposit
            comes off your total — it&apos;s not an extra fee. Final labor is
            billed on actual time worked.
          </p>
          <ul className="grid gap-2 text-sm text-slate-300">
            <li>· 1 person — {formatCents(settings.rate1Cents)}/hr (small loads, single heavy items)</li>
            <li>· 2 people — {formatCents(settings.rate2Cents)}/hr (most apartments and pickups)</li>
            <li>· 3 people — {formatCents(settings.rate3Cents)}/hr (houses, cleanouts, tight timelines)</li>
            <li>· Moving: you provide the truck — we load, unload, and place everything</li>
            <li>· Junk removal: 2-hour minimum; disposal fees confirmed with you before work starts</li>
            <li>· Included in every booking: loading, unloading, and placing items where you want them — junk pickups include hauling it away</li>
          </ul>
          <Link href="/book" className={cn(buttonVariants({ variant: "secondary" }), "w-fit")}>
            Request my crew
          </Link>
        </div>
        <QuoteCalculator rates={rates} />
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center">
        <h2 className="text-2xl font-bold">One tap. One person. Zero runaround.</h2>
        <p className="mx-auto mt-2 max-w-xl text-slate-300">
          Skip the call centers and the phone tag. Your request lands
          directly with Marquez — the owner — who personally approves and
          runs every job. You follow it live from your account, day or
          night. That&apos;s the S7 standard: personal, fast, and done
          right.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/intake" className={cn(buttonVariants({ size: "lg" }))}>
            Start my request
          </Link>
          <Link
            href="/account"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            Track my request
          </Link>
        </div>
      </section>
    </div>
  );
}
