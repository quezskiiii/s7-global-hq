import type { Metadata } from "next";
import { ServiceDetail } from "@/components/service-detail";
import { serviceBySlug } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Junk Removal — Metro Atlanta | S7 Maps & Moving",
  description:
    "Junk removal across Metro Atlanta: same crew rates as moving, 2-hour minimum, $50 deposit. Disposal fees confirmed with you before work starts.",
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
