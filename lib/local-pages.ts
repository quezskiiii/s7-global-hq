export interface LocalPage {
  slug: string;
  eyebrow: string;
  title: string;
  highlight: string;
  intro: string;
  services: string[];
  pricingTitle: string;
  pricing: string;
  faqs: { q: string; a: string }[];
  note: string;
  ctaLabel: string;
  metaTitle: string;
  metaDescription: string;
}

export const LOCAL_PAGES: LocalPage[] = [
  {
    slug: "estate-cleanout-south-atlanta",
    eyebrow: "Estate · whole-house · property turns",
    title: "Estate Cleanout in",
    highlight: "South Atlanta",
    intro:
      "Whole-house, estate, eviction and move-out cleanouts — College Park, East Point, Hapeville, South Fulton, Cascade and Southwest Atlanta.",
    services: [
      "Whole-house & estate cleanouts",
      "Furniture, mattresses & appliances",
      "Garage, basement & attic cleanouts",
      "Property turns for landlords & realtors",
    ],
    pricingTitle: "Flat pricing, disposal included",
    pricing:
      "Typical whole-house cleanouts average around $1,250, depending on volume, stairs, heavy items and disposal. Smaller loads: pickup from $125, room/quarter from $249, half $349–$450, full $599–$799+. Flat total quoted from photos before work — disposal included, no '+ disposal' surprise.",
    faqs: [
      { q: "How fast is a quote?", a: "Send photos + ZIP and get a flat quote same day in most cases." },
      { q: "Is disposal included?", a: "Yes — the quoted total includes disposal." },
      { q: "Do I pay upfront?", a: "No. Deposit only after you approve the final quote, credited to your total." },
    ],
    note: "Service-area business — no walk-in location. Coverage confirmed by ZIP at quote. A request is not a confirmed appointment until the owner reviews and approves it.",
    ctaLabel: "Get a flat quote",
    metaTitle: "Estate & Whole-House Cleanout South Atlanta | Flat Quotes — S7 Global Solutions",
    metaDescription:
      "Estate and whole-house cleanout in South Atlanta. Send photos + ZIP for a flat quote, disposal included. Deposit only after quote approval.",
  },
  {
    slug: "dumpster-rental-newnan-peachtree",
    eyebrow: "Roll-off dumpsters · quote requests",
    title: "Dumpster Rental in",
    highlight: "Newnan & Peachtree City",
    intro:
      "Roll-off dumpsters for cleanouts, remodels, roofing and yard projects. Tell us the project — we match size and rental period.",
    services: [
      "10–20 yard dumpsters for cleanouts & remodels",
      "Driveway-friendly placement guidance",
      "Flexible rental periods",
      "Load-it-yourself or ask about full-service cleanout",
    ],
    pricingTitle: "Honest local pricing",
    pricing:
      "Typical local rentals run around a $499 median depending on size, rental days, tonnage included and delivery distance. Final price, weight limit and overage rate confirmed in writing before delivery — no hidden fees.",
    faqs: [
      { q: "What size do I need?", a: "10yd: small cleanout. 15–20yd: remodel/whole-house. Send photos and we'll size it." },
      { q: "What's included?", a: "Delivery, pickup, rental period and stated tonnage — confirmed before you pay." },
      { q: "Can you load it too?", a: "Yes — full-service cleanout quotes available if you don't want to load." },
    ],
    note: "Quote-request page. Availability, sizes and tonnage confirmed with the servicing operator before booking. Deposit only after quote approval where applicable.",
    ctaLabel: "Request a dumpster quote",
    metaTitle: "Dumpster Rental Newnan & Peachtree City GA | Quote Request — S7 Global Solutions",
    metaDescription:
      "Dumpster rental quote requests in Newnan and Peachtree City, GA. Sizes, rental periods and flat pricing explained before you pay.",
  },
  {
    slug: "local-moving-peachtree-fayetteville",
    eyebrow: "Licensed movers · referral service",
    title: "Local Moving in",
    highlight: "Peachtree City & Fayetteville",
    intro:
      "Moving locally? We connect you with licensed Georgia movers for homes, apartments and offices.",
    services: [
      "Licensed local movers — homes & apartments",
      "Packing, loading & unloading options",
      "Furniture & heavy-item handling by the mover",
      "Cleanout/haul-away add-on quotes via S7",
    ],
    pricingTitle: "Quoted by the licensed mover",
    pricing:
      "Local moves are quoted by the licensed mover based on home size, distance, stairs and packing. Get the mover's written estimate, license and insurance details before booking — compare at least two.",
    faqs: [
      { q: "Who moves my stuff?", a: "A licensed Georgia moving company — S7 is a referral/lead service for moving, not the mover." },
      { q: "How do I get a quote?", a: "Send move date, ZIPs, home size and photos/inventory; a licensed mover replies with an estimate." },
      { q: "Can junk be hauled too?", a: "Yes — S7 quotes cleanout/haul-away separately." },
    ],
    note: "S7 Global Solutions is not a licensed mover and does not transport household goods. Moving services are provided by independent licensed movers; verify license/insurance with your mover.",
    ctaLabel: "Request a moving quote",
    metaTitle: "Local Moving Peachtree City & Fayetteville GA | Licensed Movers — S7 Global Solutions",
    metaDescription:
      "Connect with licensed local movers in Peachtree City and Fayetteville, GA. S7 is a referral service, not the mover. Request a moving quote.",
  },
];

export function localPage(slug: string): LocalPage {
  const page = LOCAL_PAGES.find((p) => p.slug === slug);
  if (!page) throw new Error(`Unknown local page: ${slug}`);
  return page;
}
