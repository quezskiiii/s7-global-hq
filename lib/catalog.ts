import { CARE_DELIVERABLES, MAPS_PRICES } from "./pricing";
import { formatCents } from "./utils";

/**
 * Central public catalog — the ONE place public-facing service copy,
 * coverage, and Maps prices are defined (Bold Modern build, step 2/7).
 * Numbers come from MAPS_PRICES in lib/pricing.ts so they can never
 * drift between pages. Crew rates live in owner settings and are
 * passed into components at render time.
 */

export type Division = "maps" | "local";

export interface ServiceInfo {
  slug: "maps" | "moving" | "delivery" | "junk";
  name: string;
  division: Division;
  coverage: "NATIONWIDE" | "METRO ATLANTA";
  blurb: string;
  detail: string;
  priceLabel: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  includes: string[];
}

export const SERVICES: ServiceInfo[] = [
  {
    slug: "junk",
    name: "Junk Removal",
    division: "local",
    coverage: "METRO ATLANTA",
    blurb:
      "Point at what needs to go — we lift it, load it, and haul it away. Garage, attic, unit, and move-out cleanouts across South Atlanta and Metro Atlanta.",
    detail:
      "Junk removal is billed hourly by crew size: $50/hr for 1 mover, $85/hr for 2 movers, or $125/hr for 3 movers, with a 2-hour minimum. The $50 booking deposit is due only after you accept the final quote and is credited toward your total. Disposal and dump fees are confirmed separately with you before work begins. Owner-operated; helper/crew size subject to availability and job approval.",
    priceLabel: "From $50/hr",
    ctaLabel: "Get My Pickup",
    ctaHref: "/book?service=junk",
    image: "/images/card-junk.jpg",
    includes: [
      "Lifting, loading, and hauling away — we take it from where it sits",
      "Furniture, appliances, mattresses, and cleanouts",
      "Hourly crew labor: $50/hr for 1 mover, $85/hr for 2 movers, or $125/hr for 3 movers; 2-hour minimum for junk removal",
      "$50 deposit after you accept your final quote — credited toward your total",
      "Disposal and dump fees confirmed separately with you before work starts",
    ],
  },

  {
    slug: "moving",
    name: "Moving",
    division: "local",
    coverage: "METRO ATLANTA",
    blurb:
      "Labor-only moving help across Metro Atlanta: you rent the truck, we do the loading, unloading, and in-home placement. Owner-operated; helper/crew size subject to availability and job approval.",
    detail:
      "Apartments, houses, storage units, load and unload jobs. Straight hourly crew rates, priced before you book, billed on actual time worked — the booking deposit comes off your total.",
    priceLabel: "From $50/hr",
    ctaLabel: "Request Moving Labor",
    ctaHref: "/book",
    image: "/images/card-moving.jpg",
    includes: [
      "Loading, unloading, and in-home placement",
      "Furniture, appliances, and storage units",
      "Owner-operated; helper/crew size subject to availability and job approval",
      "$50 deposit after you accept your final quote — credited toward your total",
      "You provide the truck — we bring the muscle",
    ],
  },
  {
    slug: "delivery",
    name: "Delivery",
    division: "local",
    coverage: "METRO ATLANTA",
    blurb:
      "Pickup and drop-off across Metro Atlanta — furniture, appliances, marketplace buys, and single big items, priced by quote.",
    detail:
      "Delivery is priced by distance, items, and requirements, so every job gets a custom quote first. Nothing is charged until you approve the quote — no online price, no surprises.",
    priceLabel: "Custom Quote",
    ctaLabel: "Request Delivery",
    ctaHref: "/intake?service=delivery",
    image: "/images/card-delivery.jpg",
    includes: [
      "Pickup and drop-off anywhere in Metro Atlanta",
      "Furniture, appliances, and marketplace purchases",
      "Custom quote by distance, items, and requirements",
      "No charge until you approve the quote",
      "Scheduling subject to availability and job approval",
    ],
  },
  {
    slug: "maps",
    name: "Maps Setup",
    division: "maps",
    coverage: "NATIONWIDE",
    blurb:
      "Your Google Business Profile and Apple Maps listing, claimed, built, and verified for you — set up remotely, wherever your shop is.",
    detail:
      "For local shops nationwide that customers can't find — or find with the wrong hours, the wrong pin, or a competitor's name. The owner builds every listing by hand and handles verification start to finish.",
    priceLabel: `From ${formatCents(MAPS_PRICES.basicTotal)} one-time`,
    ctaLabel: "Start Maps Setup",
    ctaHref: "/intake",
    image: "/images/card-maps.jpg",
    includes: [
      "Google Business Profile claimed, built, and verified",
      "Apple Maps listing to match",
      "Categories, services, photos, and hours done for you",
      "Verification handled start to finish",
      "Care Pro keeps it accurate month after month",
    ],
  },];

export function serviceBySlug(slug: string): ServiceInfo | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export interface MapsPackageInfo {
  name: string;
  price: string;
  note: string;
  featured?: boolean;
  features: string[];
}

export const MAPS_PACKAGES: MapsPackageInfo[] = [
  {
    name: "Basic Listing",
    price: formatCents(MAPS_PRICES.basicTotal),
    note: "One-time · due when your listing goes live",
    features: [
      "Core listing claimed and corrected on Google + Apple Maps",
      "Right name, pin, hours, and contact route",
      "Nothing to pay until your listing is live",
    ],
  },
  {
    name: "Full Maps Setup",
    price: formatCents(MAPS_PRICES.fullTotal),
    note: `Pay ${formatCents(MAPS_PRICES.fullHalf)} to start. Remaining ${formatCents(MAPS_PRICES.fullHalf)} when live.`,
    featured: true,
    features: [
      "Google Business Profile + Apple Maps built for you",
      "Categories, services, photos, and hours done for you",
      "Verification handled start to finish",
      "Set up remotely — any US city",
    ],
  },
  {
    name: "Maps Care Pro",
    price: `${formatCents(MAPS_PRICES.careMonthly)}/mo`,
    note: "Ongoing care · month-to-month, cancel anytime",
    features: CARE_DELIVERABLES,
  },
];

export const HOW_STEPS = [
  {
    title: "Select service",
    body: "Pick junk removal or another local Metro Atlanta service — moving or delivery — or Maps Setup nationwide.",
  },
  {
    title: "Submit details",
    body: "Two minutes on the form. Your request lands directly with the owner — no call centers, no phone tag.",
  },
  {
    title: "Confirm and complete",
    body: "The owner reviews your request and confirms the labor estimate. Disposal and dump fees are discussed separately with you before work begins; you track the job from your account.",
  },
];

export const WHY_POINTS = [
  {
    title: "Clear pricing",
    body: "Crew rates and the booking deposit are shown before you book. Disposal and dump fees are confirmed separately with you before work begins.",
  },
  {
    title: "Secure payments",
    body: "Payment instructions are sent with your approved quote. S7 never sees or stores your card number.",
  },
  {
    title: "Direct communication",
    body: "One person — Marquez, the owner — approves and runs every job. Requests are reviewed by the owner during business hours.",
  },
  {
    title: "Defined coverage",
    body: "Junk removal, moving, and delivery are Metro Atlanta only. Maps Setup is nationwide and remote — no guessing.",
  },
];

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQS: FaqItem[] = [
  {
    q: "How much does Maps Setup cost?",
    a: `Full Maps Setup is ${formatCents(MAPS_PRICES.fullTotal)} — ${formatCents(MAPS_PRICES.fullHalf)} to start and ${formatCents(MAPS_PRICES.fullHalf)} when your listing goes live. Basic Listing is ${formatCents(MAPS_PRICES.basicTotal)}, due only when live. Maps Care Pro, the ongoing care plan, is ${formatCents(MAPS_PRICES.careMonthly)}/mo, month-to-month.`,
  },
  {
    q: "Is Maps Setup really available in my city?",
    a: "Yes — Maps Setup is nationwide and done remotely. If your shop is anywhere in the US, the setup works the same way. Moving, delivery, and junk removal are Metro Atlanta only.",
  },
  {
    q: "How is junk removal priced?",
    a: "Junk removal is billed hourly by crew size: $50/hr for 1 mover, $85/hr for 2 movers, or $125/hr for 3 movers, with a 2-hour minimum. The $50 deposit is due after you accept the quote and is credited toward your total. Disposal and dump fees are confirmed separately before work begins.",
  },
  {
    q: "What does the deposit cover?",
    a: "For moving and junk removal, the $50 deposit is due only after you accept your final quote; it is credited toward your total and is never an extra fee on top. Deposit terms are confirmed in writing with your quote; reschedule 24+ hours before your arrival window. Full Maps Setup starts with $125.",
  },
  {
    q: "How does booking work?",
    a: "Pick your service and submit the two-minute form. The owner reviews it and sends a final quote; the $50 deposit is due only after you accept that quote, with payment instructions included. Track status, balance, and receipts from your account.",
  },
  {
    q: "How long until my listing is verified?",
    a: "Listings are set up and verified by hand. Timelines depend on Google and Apple review — most verifications clear within a few business days, and you can watch the status from your account the whole time.",
  },
  {
    q: "Do you provide the truck for moves?",
    a: "Moving is labor-only: you rent the truck, our crew does the loading, unloading, and in-home placement. That keeps your price to straight hourly labor — no truck markup.",
  },
  {
    q: "How is delivery priced?",
    a: "Delivery is a custom quote based on distance, items, and requirements. Send the details and you get a quote first — nothing is charged until you approve it.",
  },
  {
    q: "Can I cancel a care plan?",
    a: "Anytime. Maps Care Pro is month-to-month with no contract — cancel and it simply stops at the end of the month.",
  },
];
