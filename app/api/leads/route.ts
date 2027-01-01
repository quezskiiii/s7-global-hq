import { NextResponse } from "next/server";
import { z } from "zod";
import { isBookableDate, isService, orderRef, packageForService, todayEastern } from "@/lib/domain";
import { createLead, listLeads, listPhotosByLead } from "@/lib/leads";
import { auth } from "@/lib/auth";
import { hasDashboardAccess } from "@/lib/access";
import { listTeamEmails } from "@/lib/team";
import { junkQuote, movingQuote, type CrewSize } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";
import { notifyNewLead } from "@/lib/notify";
import { notifyCustomerRequestReceived } from "@/lib/customer-email";
import { TERMS_VERSION } from "@/lib/legal";
import { AUTHORIZATION_LOG_LINE, isMapsService } from "@/lib/disclosure";
import { isCoreServiceZip, normalizeZip } from "@/lib/service-area";
import { MAX_PHOTOS } from "@/lib/photo-rules";
import { issueUploadToken } from "@/lib/upload-token";
import { clientKey, rateLimited } from "@/lib/rate-limit";
import {
  DONATE_OPTIONS,
  LOAD_SIZES,
  REFERRAL_SOURCES,
  TIME_WINDOWS,
} from "@/lib/order-capture";

const intakeSchema = z.object({
  kind: z.literal("intake"),
  name: z.string().trim().min(1, "Name is required."),
  business: z.string().trim().default(""),
  phone: z.string().trim().min(1, "Phone is required."),
  email: z.string().trim().email("Enter a valid email."),
  service: z.string().refine(isService, "Pick a service."),
  message: z.string().trim().default(""),
  authorized: z.boolean().optional(),
});

const bookingSchema = z.object({
  kind: z.literal("booking"),
  service: z.enum(["moving", "junk"]).default("moving"),
  name: z.string().trim().min(1, "Name is required."),
  phone: z.string().trim().min(1, "Phone is required."),
  email: z.string().trim().email("Enter a valid email."),
  date: z
    .string()
    .trim()
    .min(1, "Pick a date.")
    .refine(
      (d) => isBookableDate(d, todayEastern()),
      "Pick an available date: Monday-Saturday, not in the past. Sundays are unavailable.",
    ),
  crew: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  hours: z.number().positive("Hours must be positive."),
  addresses: z.string().trim().min(1, "Tell us the address and items."),
  zip: z
    .string()
    .trim()
    .refine((v) => normalizeZip(v) !== null, "Enter a valid 5-digit ZIP code."),
  photoCount: z.number().int().min(0).max(MAX_PHOTOS).default(0),
  agreedToTerms: z.literal(true, {
    errorMap: () => ({
      message:
        "Please agree to the Terms of Service and Removal Authorization to submit.",
    }),
  }),
  signerName: z.string().trim().min(1, "Type your full name to sign."),
  marketingPhotoOptIn: z.boolean().default(false),
  message: z.string().trim().default(""),
  source: z.enum(["property-managers"]).optional(),
  // 30-point order capture (optional for older clients; form requires key ones)
  timeWindow: z.enum(TIME_WINDOWS).optional(),
  items: z.string().trim().max(2000).default(""),
  heavyItems: z.string().trim().max(500).default(""),
  loadSize: z.enum(LOAD_SIZES).optional(),
  stairsAccess: z.string().trim().max(500).default(""),
  parkingGate: z.string().trim().max(500).default(""),
  referralSource: z.enum(REFERRAL_SOURCES).optional(),
  bestContact: z.string().trim().max(200).default(""),
  onSitePerson: z.string().trim().max(120).default(""),
  onSitePhone: z.string().trim().max(40).default(""),
  hazardousItems: z.string().trim().max(500).default(""),
  donateVsTrash: z.enum(DONATE_OPTIONS).optional(),
  pets: z.string().trim().max(200).default(""),
  backupDate: z.string().trim().max(10).default(""),
});

const bodySchema = z.discriminatedUnion("kind", [intakeSchema, bookingSchema]);

export async function POST(req: Request): Promise<NextResponse> {
  if (rateLimited(clientKey(req, "lead"), 10)) {
    return NextResponse.json(
      { error: "Too many requests — wait a few minutes and try again." },
      { status: 429 },
    );
  }
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first ? first.message : "Check the form and try again." },
      { status: 400 },
    );
  }
  try {
    if (parsed.data.kind === "intake") {
      const d = parsed.data;
      if (isMapsService(d.service) && d.authorized !== true) {
        return NextResponse.json(
          {
            error:
              "Please confirm the authorization checkbox so we can set up your listings.",
          },
          { status: 400 },
        );
      }
      const message = isMapsService(d.service)
        ? [d.message, AUTHORIZATION_LOG_LINE].filter(Boolean).join("\n")
        : d.message;
      const lead = await createLead({
        name: d.name,
        business: d.business,
        phone: d.phone,
        email: d.email,
        service: d.service,
        message,
        stage: "lead",
        package: packageForService(d.service),
        depositPaid: false,
        estimateCents: 0,
      });
      await notifyNewLead(lead);
      return NextResponse.json({ ok: true, id: lead.id, ref: orderRef(lead.id) }, { status: 201 });
    }
    const d = parsed.data;
    const settings = await getSettings();
    const junk = d.service === "junk";
    const quote = junk
      ? junkQuote(d.crew as CrewSize, d.hours, settings)
      : movingQuote(d.crew as CrewSize, d.hours, settings);
    const crewWord =
      d.crew === 1 ? (junk ? "person" : "mover") : junk ? "people" : "movers";
    const zip = normalizeZip(d.zip) ?? "";
    const outOfArea = !isCoreServiceZip(zip);
    const message = [
      `${junk ? "Pickup" : "Move"} date: ${d.date}`,
      `ZIP: ${zip}${outOfArea ? " — OUTSIDE core South Atlanta area (confirm availability/travel fee)" : ""}`,
      d.photoCount > 0 ? `Photos: ${d.photoCount} attached to this request` : "",
      `Crew: ${d.crew} ${crewWord}, ~${d.hours} hrs${junk ? " (2-hr minimum)" : ""}`,
      `${junk ? "Pickup address/items" : "Addresses/notes"}: ${d.addresses}`,
      d.timeWindow ? `Time window: ${d.timeWindow}` : "",
      d.items ? `Items: ${d.items}` : "",
      d.heavyItems ? `Heavy items: ${d.heavyItems}` : "",
      d.loadSize ? `Load size: ${d.loadSize}` : "",
      d.stairsAccess ? `Stairs/access: ${d.stairsAccess}` : "",
      d.parkingGate ? `Parking/gate: ${d.parkingGate}` : "",
      d.referralSource ? `Heard via: ${d.referralSource}` : "",
      d.bestContact ? `Best contact: ${d.bestContact}` : "",
      d.onSitePerson ? `On site: ${d.onSitePerson} ${d.onSitePhone}` : "",
      d.hazardousItems ? `Hazardous: ${d.hazardousItems}` : "",
      d.donateVsTrash ? `Donate vs trash: ${d.donateVsTrash}` : "",
      d.pets ? `Pets: ${d.pets}` : "",
      d.backupDate ? `Backup date: ${d.backupDate}` : "",
      junk
        ? "Disposal/dump fees to be confirmed with the customer before work starts."
        : "",
      d.source ? `Source: ${d.source}` : "",
      d.message ? `Extra: ${d.message}` : "",
      `Agreement: terms/waiver v${TERMS_VERSION} agreed + signed (typed) by ${d.signerName} at ${new Date().toISOString()}`,
      `Marketing photo opt-in: ${d.marketingPhotoOptIn ? "YES" : "no"}`,
    ]
      .filter(Boolean)
      .join("\n");
    const lead = await createLead({
      name: d.name,
      business: "",
      phone: d.phone,
      email: d.email,
      service: d.service,
      message,
      stage: "lead",
      package: junk ? "junk" : "moving",
      depositPaid: false,
      estimateCents: quote.totalCents,
      zip,
      outOfArea,
      termsAgreedAt: Date.now(),
      termsVersion: TERMS_VERSION,
      pickupAddress: d.addresses,
      scheduledDate: d.date,
      timeWindow: d.timeWindow ?? "",
      items: d.items,
      heavyItems: d.heavyItems,
      loadSize: d.loadSize ?? "",
      stairsAccess: d.stairsAccess,
      parkingGate: d.parkingGate,
      referralSource: d.referralSource ?? (d.source ?? ""),
      bestContact: d.bestContact,
      onSitePerson: d.onSitePerson,
      onSitePhone: d.onSitePhone,
      hazardousItems: d.hazardousItems,
      donateVsTrash: d.donateVsTrash ?? "",
      pets: d.pets,
      backupDate: d.backupDate,
    });
    // Owner alert + customer confirmation. Neither can fail the booking:
    // both senders swallow errors and skip when email is unconfigured.
    const [, customerEmailSent] = await Promise.all([
      notifyNewLead(lead),
      notifyCustomerRequestReceived({
        id: lead.id,
        name: d.name,
        email: d.email,
        service: d.service,
        date: d.date,
        zip,
        photoCount: d.photoCount,
        outOfArea,
      }),
    ]);
    return NextResponse.json(
      {
        ok: true,
        id: lead.id,
        ref: orderRef(lead.id),
        estimateCents: quote.totalCents,
        outOfArea,
        customerEmailSent,
        uploadToken: issueUploadToken(lead.id),
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Something went wrong saving your request. Please try again." },
      { status: 500 },
    );
  }
}

/** Dashboard live refresh: current leads + photo refs (auth required). */
export async function GET(): Promise<NextResponse> {
  const user = await auth.getSession();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasDashboardAccess(user, await listTeamEmails())) {
    return NextResponse.json({ error: "Dashboard access only." }, { status: 403 });
  }
  const [leads, photos] = await Promise.all([listLeads(), listPhotosByLead()]);
  return NextResponse.json({ leads, photosByLead: Object.fromEntries(photos) });
}
