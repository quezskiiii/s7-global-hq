/** 20-point order capture: shared enums + completeness. Pure, client-safe. */
import type { Lead } from "./db/schema";

export const LOAD_SIZES = [
  "single-item",
  "quarter",
  "half",
  "three-quarter",
  "full",
  "not-sure",
] as const;
export const LOAD_SIZE_LABELS: Record<(typeof LOAD_SIZES)[number], string> = {
  "single-item": "Single item / minimum pickup",
  quarter: "Room / quarter load",
  half: "Partial / half load",
  "three-quarter": "Three-quarter load",
  full: "Full load / estate",
  "not-sure": "Not sure — quote from photos",
};

export const TIME_WINDOWS = [
  "8-10am",
  "10am-12pm",
  "12-2pm",
  "2-4pm",
  "4-6pm",
  "6-8pm",
  "flexible",
] as const;
export const TIME_WINDOW_LABELS: Record<(typeof TIME_WINDOWS)[number], string> = {
  "8-10am": "8–10 AM",
  "10am-12pm": "10 AM–12 PM",
  "12-2pm": "12–2 PM",
  "2-4pm": "2–4 PM",
  "4-6pm": "4–6 PM",
  "6-8pm": "6–8 PM",
  flexible: "Flexible",
};

export const REFERRAL_SOURCES = [
  "google",
  "facebook",
  "instagram",
  "friend-family",
  "property-manager",
  "repeat-customer",
  "website",
  "other",
] as const;
export const REFERRAL_SOURCE_LABELS: Record<
  (typeof REFERRAL_SOURCES)[number],
  string
> = {
  google: "Google",
  facebook: "Facebook",
  instagram: "Instagram",
  "friend-family": "Friend / family",
  "property-manager": "Property manager",
  "repeat-customer": "Repeat customer",
  website: "S7 website",
  other: "Other",
};

export const PHOTO_KINDS = ["customer", "before", "after"] as const;
export type PhotoKind = (typeof PHOTO_KINDS)[number];

const CAPTURE_LABELS = ["Name","Phone","Email","Address + ZIP","Service","Customer photos","Items","Load size","Stairs/access","Parking/gate","Date + window","Flat quote","Deposit + method","Balance","Disposal site","Truck/helper","Terms signed","Before photos","After photos","Review ask + source","Best contact","On-site person","Hazardous items","Donate vs trash","Pets","Backup date","Invoice sent","Collected + split","Helper paid/hours","Follow-up date"];

/** Labels of capture points still missing (tap-to-fill checklist). */
export function missingCaptureFields(lead: Lead, photoKinds: string[] = []): string[] {
  return captureChecks(lead, photoKinds).flatMap((ok, i) => ok ? [] : [CAPTURE_LABELS[i] ?? `Field ${i+1}`]);
}

/** How many of the 30 capture points are filled for one order. */
export function orderCaptureCount(
  lead: Lead,
  photoKinds: string[] = [],
): number {
  return captureChecks(lead, photoKinds).filter(Boolean).length;
}

function captureChecks(lead: Lead, photoKinds: string[] = []): boolean[] {
  const has = (v: string) => v.trim() !== "";
  const checks = [
    has(lead.name),
    has(lead.phone),
    has(lead.email),
    has(lead.pickupAddress) && has(lead.zip),
    has(lead.service),
    photoKinds.includes("customer"),
    has(lead.items),
    has(lead.loadSize),
    has(lead.stairsAccess),
    has(lead.parkingGate),
    has(lead.scheduledDate) && has(lead.timeWindow),
    lead.quoteAmountCents > 0,
    lead.depositPaid && (has(lead.paymentProvider) || has(lead.paymentMethodNote)),
    lead.quoteAmountCents > 0, // balance = quote − deposit, shown in dashboard
    has(lead.disposalSite),
    has(lead.truckHelper),
    lead.termsAgreedAt > 0,
    photoKinds.includes("before") || has(lead.beforePhotosNote),
    photoKinds.includes("after") || has(lead.afterPhotosNote),
    lead.reviewAskSentAt > 0 && has(lead.referralSource),
    has(lead.bestContact),
    has(lead.onSitePerson) && has(lead.onSitePhone),
    has(lead.hazardousItems),
    has(lead.donateVsTrash),
    has(lead.pets),
    has(lead.backupDate),
    lead.invoiceSentAt > 0,
    lead.actualCollectedCents > 0 && has(lead.profitSplitNote),
    lead.helperPaidCents > 0 && has(lead.helperHours),
    has(lead.followUpDate),
  ];
  return checks;
}

export const DONATE_OPTIONS = ["trash-all", "donate-usable", "ask-me"] as const;
export const DONATE_LABELS: Record<(typeof DONATE_OPTIONS)[number], string> = {
  "trash-all": "Trash / haul all",
  "donate-usable": "Donate usable items if possible",
  "ask-me": "Ask me item by item",
};
