import type { Metadata } from "next";
import { ServiceDetail } from "@/components/service-detail";
import { serviceBySlug } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Junk Removal — Metro Atlanta | S7 Maps & Moving",
  description:
    "Junk removal and cleanouts across South Atlanta and Metro Atlanta. Hourly crew rates of $50/$85/$125 per hour, a 2-hour minimum, and a $50 deposit after quote approval. Disposal and dump fees are confirmed separately before work begins.",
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
