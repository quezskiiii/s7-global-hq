import type { Metadata } from "next";
import { ServiceDetail } from "@/components/service-detail";
import { serviceBySlug } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Maps Setup — S7 Maps & Moving",
  description:
    "Google Business Profile + Apple Maps setup for local shops nationwide. Full Setup $250 ($125 to start), Basic Listing $150, Maps Care Pro $99/mo.",
};

export default async function MapsServicePage() {
  const settings = await getSettings();
  const service = serviceBySlug("maps");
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
