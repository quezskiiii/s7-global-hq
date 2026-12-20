import { DivisionPanels, Hero } from "@/components/home/hero";
import { PricingSection } from "@/components/home/pricing-section";
import {
  FaqPreview,
  PropertyManagersCta,
  FinalCta,
  HowItWorks,
  Proof,
  WhyS7,
} from "@/components/home/sections";
import { ServiceCards } from "@/components/home/service-cards";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const settings = await getSettings();
  const rates = {
    rate1Cents: settings.rate1Cents,
    rate2Cents: settings.rate2Cents,
    rate3Cents: settings.rate3Cents,
    depositCents: settings.depositCents,
  };

  return (
    <div className="grid gap-16">
      <Hero />
      <DivisionPanels />
      <ServiceCards />
      <PricingSection rates={rates} />
      <HowItWorks />
      <WhyS7 />
      <Proof />
      <PropertyManagersCta />
      <FaqPreview />
      <FinalCta />
    </div>
  );
}
