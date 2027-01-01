import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { hasDashboardAccess } from "@/lib/access";
import {
  BOOKING_STATUSES,
  canAdvance,
  isLaborService,
  isStage,
  orderRef,
  toStage,
  type BookingStatus,
} from "@/lib/domain";
import { deleteLead, getLead, updateLead, type LeadPatch } from "@/lib/leads";
import { listTeamEmails } from "@/lib/team";
import {
  notifyCustomerApproved,
  notifyCustomerDepositPaid,
  notifyCustomerQuoteReady,
} from "@/lib/customer-email";
import { SITE_URL } from "@/lib/legal";
import {
  quoteSendBlocker,
  statusAfterDepositPaid,
  statusAfterDepositUnmarked,
  statusAfterQuoteSent,
} from "@/lib/quote";
import { issueQuoteToken } from "@/lib/quote-token";
import { stripeConfigured } from "@/lib/stripe";

const patchSchema = z.object({
  stage: z.string().refine(isStage, "Invalid stage.").optional(),
  depositPaid: z.boolean().optional(),
  approved: z.boolean().optional(),
  /** Owner sends the final all-in quote (junk/moving, approved leads). */
  sendQuote: z.boolean().optional(),
  quoteAmountCents: z.number().int().positive().max(10_000_000).optional(),
  depositAmountCents: z.number().int().positive().max(1_000_000).optional(),
  /** Manual payment method note: Cash / Cash App / Venmo / Shopify / … */
  paymentMethodNote: z.string().trim().max(120).optional(),
  bookingStatus: z.enum(BOOKING_STATUSES as [BookingStatus, ...BookingStatus[]]).optional(),
  disposalSite: z.string().trim().max(200).optional(),
  disposalFeeCents: z.number().int().min(0).max(1_000_000).optional(),
  truckHelper: z.string().trim().max(200).optional(),
  beforePhotosNote: z.string().trim().max(500).optional(),
  afterPhotosNote: z.string().trim().max(500).optional(),
  reviewAskSent: z.boolean().optional(),
  invoiceSent: z.boolean().optional(),
  actualCollectedCents: z.number().int().min(0).max(10_000_000).optional(),
  profitSplitNote: z.string().trim().max(500).optional(),
  helperPaidCents: z.number().int().min(0).max(1_000_000).optional(),
  helperHours: z.string().trim().max(50).optional(),
  followUpDate: z.string().trim().max(10).optional(),
  archived: z.boolean().optional(),
  archiveReason: z.string().trim().max(200).optional(),
});

async function requireDashboard(): Promise<NextResponse | null> {
  const user = await auth.getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!hasDashboardAccess(user, await listTeamEmails())) {
    return NextResponse.json(
      { error: "Dashboard access only." },
      { status: 403 },
    );
  }
  return null;
}

function parseLeadId(id: string): number | null {
  const leadId = Number.parseInt(id, 10);
  return Number.isInteger(leadId) && leadId > 0 ? leadId : null;
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const denied = await requireDashboard();
  if (denied) return denied;
  const { id } = await params;
  const leadId = parseLeadId(id);
  if (leadId === null) {
    return NextResponse.json({ error: "Invalid lead id." }, { status: 400 });
  }
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update." }, { status: 400 });
  }
  const lead = await getLead(leadId);
  if (!lead) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }
  const data = parsed.data;
  const labor = isLaborService(lead.service);

  if (data.stage !== undefined) {
    const approvedAfter = data.approved ?? lead.approved;
    const allowed = canAdvance({
      approved: approvedAfter,
      from: toStage(lead.stage),
      to: toStage(data.stage),
    });
    if (!allowed) {
      return NextResponse.json(
        { error: "Approve this order before moving it forward." },
        { status: 400 },
      );
    }
  }

  // A Stripe-confirmed deposit cannot be un-marked from the dashboard;
  // refunds are handled in Stripe so the record stays truthful.
  if (
    data.depositPaid === false &&
    lead.depositPaid &&
    lead.paymentProvider === "stripe"
  ) {
    return NextResponse.json(
      {
        error:
          "This deposit was paid via Stripe. Refund it in Stripe instead of un-marking it here.",
      },
      { status: 400 },
    );
  }

  const patch: LeadPatch = {};
  if (data.stage !== undefined) patch.stage = data.stage;
  if (data.approved !== undefined) patch.approved = data.approved;
  if (data.bookingStatus !== undefined) {
    patch.bookingStatus = data.bookingStatus;
  }
  if (data.disposalSite !== undefined) patch.disposalSite = data.disposalSite;
  if (data.disposalFeeCents !== undefined) patch.disposalFeeCents = data.disposalFeeCents;
  if (data.truckHelper !== undefined) patch.truckHelper = data.truckHelper;
  if (data.beforePhotosNote !== undefined) patch.beforePhotosNote = data.beforePhotosNote;
  if (data.afterPhotosNote !== undefined) patch.afterPhotosNote = data.afterPhotosNote;
  if (data.reviewAskSent !== undefined)
    patch.reviewAskSentAt = data.reviewAskSent ? (lead.reviewAskSentAt || Date.now()) : 0;
  if (data.invoiceSent !== undefined)
    patch.invoiceSentAt = data.invoiceSent ? (lead.invoiceSentAt || Date.now()) : 0;
  if (data.actualCollectedCents !== undefined) patch.actualCollectedCents = data.actualCollectedCents;
  if (data.profitSplitNote !== undefined) patch.profitSplitNote = data.profitSplitNote;
  if (data.helperPaidCents !== undefined) patch.helperPaidCents = data.helperPaidCents;
  if (data.helperHours !== undefined) patch.helperHours = data.helperHours;
  if (data.followUpDate !== undefined) patch.followUpDate = data.followUpDate;
  if (data.archived !== undefined) patch.archivedAt = data.archived ? (lead.archivedAt || Date.now()) : 0;
  if (data.archiveReason !== undefined) patch.archiveReason = data.archiveReason;

  let quoteUrl = "";
  let quoteEmailSent = false;
  if (data.sendQuote) {
    const quoteAmountCents = data.quoteAmountCents ?? lead.quoteAmountCents;
    const depositAmountCents =
      data.depositAmountCents ?? lead.depositAmountCents;
    const blocker = quoteSendBlocker(
      { ...lead, approved: data.approved ?? lead.approved },
      quoteAmountCents,
      depositAmountCents,
    );
    if (blocker) {
      return NextResponse.json({ error: blocker }, { status: 400 });
    }
    const now = Date.now();
    patch.quoteAmountCents = quoteAmountCents;
    patch.depositAmountCents = depositAmountCents;
    patch.quoteSentAt = now;
    patch.quoteAcceptedAt = 0;
    patch.paymentFlag = "";
    patch.bookingStatus = statusAfterQuoteSent(lead);
    const token = issueQuoteToken({
      leadId,
      quoteAmountCents,
      depositAmountCents,
    });
    quoteUrl = `${SITE_URL}/quote/${orderRef(leadId)}?token=${encodeURIComponent(token)}`;
    await updateLead(leadId, patch);
    if (lead.email) {
      quoteEmailSent = await notifyCustomerQuoteReady({
        id: leadId,
        name: lead.name,
        email: lead.email,
        service: lead.service,
        quoteAmountCents,
        depositAmountCents,
        quoteUrl,
      });
    }
    return NextResponse.json({
      ok: true,
      quoteUrl,
      quoteEmailSent,
      stripeConfigured: stripeConfigured(),
      manualMode: !stripeConfigured(),
    });
  }

  if (data.depositPaid !== undefined) {
    patch.depositPaid = data.depositPaid;
    if (data.depositPaid && !lead.depositPaid) {
      patch.depositPaidAt = Date.now();
      if (labor) {
        patch.paymentProvider = "manual";
        patch.paymentMethodNote =
          data.paymentMethodNote || lead.paymentMethodNote || "Manual";
        patch.paymentFlag = "";
        patch.bookingStatus =
          data.bookingStatus ?? statusAfterDepositPaid(lead);
      }
    }
    if (!data.depositPaid && lead.depositPaid) {
      patch.depositPaidAt = 0;
      patch.paymentProvider = "";
      patch.paymentMethodNote = "";
      if (labor) {
        patch.bookingStatus =
          data.bookingStatus ?? statusAfterDepositUnmarked(lead);
      }
    }
  } else if (data.paymentMethodNote !== undefined) {
    patch.paymentMethodNote = data.paymentMethodNote;
  }
  // Pipeline stage and booking status stay in step for crew jobs.
  if (labor && data.stage === "live" && data.bookingStatus === undefined) {
    patch.bookingStatus = "COMPLETED";
  }

  await updateLead(leadId, patch);

  // Customer emails on the money-relevant flips (junk/moving only).
  // Senders never throw, so email can never fail the dashboard update.
  if (labor && lead.email) {
    if (data.approved === true && !lead.approved) {
      await notifyCustomerApproved(lead);
    }
    if (data.depositPaid === true && !lead.depositPaid) {
      await notifyCustomerDepositPaid(lead, lead.depositAmountCents);
    }
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const denied = await requireDashboard();
  if (denied) return denied;
  const { id } = await params;
  const leadId = parseLeadId(id);
  if (leadId === null) {
    return NextResponse.json({ error: "Invalid lead id." }, { status: 400 });
  }
  const lead = await getLead(leadId);
  if (!lead) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }
  await deleteLead(leadId);
  return NextResponse.json({ ok: true });
}
