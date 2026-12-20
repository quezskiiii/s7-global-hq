import type { Metadata } from "next";
import { ServiceDetail } from "@/components/service-detail";
import { serviceBySlug } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Moving — Labor Only | S7 Maps & Moving",
  description:
    "Labor-only moving help in Metro Atlanta: 1 mover $50/hr, 2 movers $85/hr, 3 movers $125/hr. Owner-operated; helper/crew subject to availability. $50 deposit after you accept your final quote, credited toward your total.",
};

export default async function MovingServicePage() {
  const settings = await getSettings();
  const service = serviceBySlug("moving");
  if (!service) return null;
  return (
    <ServiceDetail
      service={service}
      rates={{
        rate1Cents: settings.rate1Cents,
        rate2Cents: settings.rate2Cents,
        rate3Cents: settings.rate3Cents,
        depositCents: settings.depositCents,
      }}
    />
  );
}
