import { isService, orderRef, SERVICE_LABELS } from "@/lib/domain";
import { sendEmail } from "@/lib/email";
import { SITE_URL } from "@/lib/legal";
import { formatCents } from "@/lib/utils";

const DASHBOARD_URL = `${SITE_URL}/dashboard`;

export interface LeadNoticeInput {
  id: number;
  name: string;
  business: string;
  phone: string;
  email: string;
  service: string;
  message: string;
  estimateCents: number;
  zip?: string;
  outOfArea?: boolean;
}

function serviceLabel(service: string): string {
  return isService(service) ? SERVICE_LABELS[service] : service;
}

export function buildLeadEmail(lead: LeadNoticeInput): {
  subject: string;
  text: string;
} {
  const label = serviceLabel(lead.service);
  const subject = `ACTION New S7 request #${lead.id} — ${label} — ${lead.name}`;
  const lines = [
    `New request just landed on S7 Maps & Moving.`,
    ``,
    `Service: ${label}`,
    `Name: ${lead.name}`,
    lead.business ? `Business: ${lead.business}` : "",
    `Phone: ${lead.phone}`,
    `Email: ${lead.email}`,
    lead.zip
      ? `ZIP: ${lead.zip}${lead.outOfArea ? " — OUTSIDE core area, confirm availability/travel fee" : ""}`
      : "",
    lead.estimateCents > 0
      ? `Estimate: ${formatCents(lead.estimateCents)}`
      : "",
    ``,
    `Details:`,
    lead.message.trim() !== "" ? lead.message : "(none given)",
    ``,
    `Reply draft (approve before sending): Hi, S7 Global Solutions got your request and will send a flat quote soon.`,
    `Approve and work it here: ${DASHBOARD_URL}`,
    `Note: email delivery needs verified sending domain (EMAIL_FROM) for reliability.`,
  ].filter((line) => line !== "");
  return { subject, text: lines.join("\n") };
}

/** Owner alert. Returns true when sent. Never throws. */
export async function notifyNewLead(lead: LeadNoticeInput): Promise<boolean> {
  const owner = process.env.OWNER_EMAIL;
  if (!owner) return false;
  const { subject, text } = buildLeadEmail(lead);
  return sendEmail({ to: owner, subject, text, replyTo: lead.email });
}


export interface PaymentAlertInput {
  id: number;
  name: string;
  service: string;
  /** e.g. "Deposit paid via Stripe" / "Payment amount mismatch — NOT confirmed" */
  headline: string;
  amountCents?: number;
  detail?: string;
}

export function buildPaymentAlertEmail(input: PaymentAlertInput): {
  subject: string;
  text: string;
} {
  const ref = orderRef(input.id);
  return {
    subject: `S7 payment (${ref}) — ${input.headline}`,
    text: [
      input.headline,
      ``,
      `Booking: ${ref} — ${serviceLabel(input.service)} — ${input.name}`,
      input.amountCents !== undefined
        ? `Amount: ${formatCents(input.amountCents)}`
        : "",
      input.detail ? `Detail: ${input.detail}` : "",
      ``,
      `Work it here: ${DASHBOARD_URL}`,
    ]
      .filter((line) => line !== "")
      .join("\n"),
  };
}

/** Owner payment alert (webhook outcomes). Never throws. */
export async function notifyOwnerPayment(
  input: PaymentAlertInput,
): Promise<boolean> {
  const owner = process.env.OWNER_EMAIL;
  if (!owner) return false;
  const { subject, text } = buildPaymentAlertEmail(input);
  return sendEmail({ to: owner, subject, text });
}
