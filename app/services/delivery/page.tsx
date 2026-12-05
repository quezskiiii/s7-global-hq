import type { Metadata } from "next";
import { ServiceDetail } from "@/components/service-detail";
import { serviceBySlug } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Delivery — Metro Atlanta | S7 Maps & Moving",
  description:
    "Pickup and drop-off across Metro Atlanta, priced by custom quote — distance, items, and requirements. Nothing is charged until you approve the quote.",
};

export default async function DeliveryServicePage() {
  const settings = await getSettings();
  const service = serviceBySlug("delivery");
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
