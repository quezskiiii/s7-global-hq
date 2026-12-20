import type { Metadata } from "next";
import { ServiceDetail } from "@/components/service-detail";
import { serviceBySlug } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Junk Removal — Metro Atlanta | S7 Maps & Moving",
  description:
    "Junk removal in South Atlanta and Metro Atlanta: flat quotes from $125, crew labor $50/$85/$125/hr, 2-hour minimum on hourly labor. $50 deposit after you accept your final quote; disposal confirmed in that quote.",
};

export default async function JunkServicePage() {
  const settings = await getSettings();
  const service = serviceBySlug("junk");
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
