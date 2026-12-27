import { Hero } from "@/components/home/hero";
import { PricingSection } from "@/components/home/pricing-section";
import {
  FaqPreview,
  FinalCta,
  HowItWorks,
} from "@/components/home/sections";
import { ServiceCards } from "@/components/home/service-cards";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      name: "S7 Global Solutions — Junk Removal & Cleanouts",
      url: "https://s7-maps-moving.vercel.app",
      logo: "https://s7-maps-moving.vercel.app/main-logo.svg",
      priceRange: "$125-$799",
      areaServed: ["South Atlanta", "College Park", "East Point", "Hapeville", "South Fulton", "Metro Atlanta"],
      openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], opens: "08:00", closes: "20:00" },
      makesOffer: [
        { "@type": "Offer", name: "Minimum pickup", price: "125", priceCurrency: "USD" },
        { "@type": "Offer", name: "Single room junk removal", price: "249", priceCurrency: "USD" },
        { "@type": "Offer", name: "Partial / half load junk removal", price: "349", priceCurrency: "USD" },
        { "@type": "Offer", name: "Three-quarter load junk removal", price: "499", priceCurrency: "USD" },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        { "@type": "Question", name: "How much does junk removal cost?", acceptedAnswer: { "@type": "Answer", text: "Flat quotes from $125 minimum pickup, $249 single room, $349 half load, $499 three-quarter, $599-$799 full unit/estate (most full units $649). Final total confirmed from photos, disposal included." } },
        { "@type": "Question", name: "When do I pay the deposit?", acceptedAnswer: { "@type": "Answer", text: "Only after you accept your final quote. The $50 deposit is paid through the secure link sent with your quote and credited toward your total. Reschedule free 24+ hours before your window." } },
        { "@type": "Question", name: "How fast do I get my quote?", acceptedAnswer: { "@type": "Answer", text: "Quote back same business day, Monday-Saturday 8am-8pm ET." } },
        { "@type": "Question", name: "Is my price locked?", acceptedAnswer: { "@type": "Answer", text: "Yes. Your written flat quote is your total, disposal included. It only changes if you add items, agreed before loading." } },
        { "@type": "Question", name: "When will you arrive?", acceptedAnswer: { "@type": "Answer", text: "Your on-time arrival window is confirmed in writing with your quote, Monday-Saturday 8am-8pm ET." } },
        { "@type": "Question", name: "What areas do you serve?", acceptedAnswer: { "@type": "Answer", text: "South Atlanta first: College Park, East Point, Hapeville, South Fulton, Cascade/SW Atlanta, then Metro Atlanta." } },
        { "@type": "Question", name: "What can't you take?", acceptedAnswer: { "@type": "Answer", text: "No hazardous waste: chemicals, fuel, paint, asbestos, or medical waste. Furniture, mattresses, appliances, garage and unit cleanouts are welcome." } },
      ],
    },
  ],
};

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA) }} />
      <Hero />
      <HowItWorks />
      <PricingSection rates={rates} />
      <ServiceCards />
      <FaqPreview />
      <FinalCta />
    </div>
  );
}
