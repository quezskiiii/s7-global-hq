import { isService, orderRef, SERVICE_LABELS } from "@/lib/domain";
import { sendEmail } from "@/lib/email";
import { SITE_URL } from "@/lib/legal";
import { formatCents } from "@/lib/utils";

/** Customer-facing emails. Sends never throw and never fail a booking;
 * delivery needs a verified Resend sending domain (see lib/email.ts). */

function serviceLabel(service: string): string {
  return isService(service) ? SERVICE_LABELS[service] : service;
}

export interface CustomerConfirmationInput {
  id: number;
  name: string;
  email: string;
  service: string;
  date: string;
  zip: string;
  photoCount: number;
  outOfArea?: boolean;
}

export function buildCustomerConfirmationEmail(
  input: CustomerConfirmationInput,
): { subject: string; text: string } {
  const ref = orderRef(input.id);
  const label = serviceLabel(input.service);
  const junk = input.service === "junk";
  const subject = `S7 request received (${ref}) — awaiting owner review`;
  const lines = [
    `Hi ${input.name},`,
    ``,
    `Thanks for your ${label} request with S7 Maps & Moving (S7 Global LLC), owner-operated in South Atlanta.`,
    ``,
    `Booking reference: ${ref}`,
    `Service: ${label}`,
    `Requested date: ${input.date}`,
    `Pickup ZIP: ${input.zip}`,
    input.photoCount > 0
      ? `Photos: you selected ${input.photoCount} photo(s) to attach to this request.`
      : `Photos: none attached. You can reply to your quote email with photos — they help us give you a flat quote.`,
    input.outOfArea
      ? `Note: your ZIP is outside our core South Atlanta area, so availability and any travel fee are confirmed with your quote — not guaranteed.`
      : "",
    ``,
    `This is a request, not yet a confirmed appointment. What happens next:`,
    `1. The owner reviews your photos, access (stairs, carry distance, heavy items), and ${junk ? "disposal" : "job details"}.`,
    `2. You receive a final all-in quote in writing${junk ? ", disposal included/confirmed in that quote" : ""}.`,
    `3. Only after you accept the quote is the $50 deposit due. Payment instructions come with the quote, and the deposit is credited toward your total — it is not an extra fee.`,
    `4. Balance is due on completion (Cash, Cash App, or Venmo).`,
    ``,
    `Need to reschedule or cancel? Reply to this email or to your quote email with your booking reference (${ref}) — reschedule 24+ hours before your arrival window. Cancellation terms: ${SITE_URL}/cancellation`,
    ``,
    `Terms of Service: ${SITE_URL}/terms`,
    `Removal Authorization (Waiver): ${SITE_URL}/waiver`,
    `Privacy Policy: ${SITE_URL}/privacy`,
    ``,
    `— S7 Maps & Moving (S7 Global LLC), South Atlanta`,
  ].filter((line) => line !== "");
  return { subject, text: lines.join("\n") };
}

/** Customer confirmation on booking submission. Never throws. */
export async function notifyCustomerRequestReceived(
  input: CustomerConfirmationInput,
): Promise<boolean> {
  const { subject, text } = buildCustomerConfirmationEmail(input);
  return sendEmail({
    to: input.email,
    subject,
    text,
    replyTo: process.env.OWNER_EMAIL || undefined,
  });
}

export interface CustomerLeadInput {
  id: number;
  name: string;
  email: string;
  service: string;
}

export function buildApprovalEmail(lead: CustomerLeadInput): {
  subject: string;
  text: string;
} {
  const ref = orderRef(lead.id);
  const junk = lead.service === "junk";
  return {
    subject: `S7 request approved to move forward (${ref}) — final quote next`,
    text: [
      `Hi ${lead.name},`,
      ``,
      `Good news: your ${serviceLabel(lead.service)} request (${ref}) has been reviewed and approved to move forward.`,
      ``,
      `Your final all-in quote${junk ? " (disposal confirmed in the quote)" : ""} and deposit instructions will follow in writing. No deposit is due until you accept that quote — once accepted, the $50 deposit confirms your job and is credited toward your total.`,
      ``,
      `Questions, reschedule, or cancel: reply to this email with your booking reference (${ref}). Reschedule 24+ hours before your arrival window.`,
      `Terms: ${SITE_URL}/terms · Cancellation: ${SITE_URL}/cancellation`,
      ``,
      `— S7 Maps & Moving (S7 Global LLC), South Atlanta`,
    ].join("\n"),
  };
}

/** Sent when the owner approves a junk/moving lead. Never throws. */
export async function notifyCustomerApproved(
  lead: CustomerLeadInput,
): Promise<boolean> {
  const { subject, text } = buildApprovalEmail(lead);
  return sendEmail({
    to: lead.email,
    subject,
    text,
    replyTo: process.env.OWNER_EMAIL || undefined,
  });
}

export function buildDepositPaidEmail(
  lead: CustomerLeadInput,
  depositCents: number,
): { subject: string; text: string } {
  const ref = orderRef(lead.id);
  return {
    subject: `S7 deposit received (${ref}) — credited to your total`,
    text: [
      `Hi ${lead.name},`,
      ``,
      `We've recorded your ${formatCents(depositCents)} deposit for your ${serviceLabel(lead.service)} job (${ref}). It is credited toward your total — the balance is due on completion (Cash, Cash App, or Venmo).`,
      ``,
      `Need to reschedule? Reply to this email with your booking reference (${ref}), 24+ hours before your arrival window.`,
      `Cancellation terms: ${SITE_URL}/cancellation · Terms: ${SITE_URL}/terms`,
      ``,
      `— S7 Maps & Moving (S7 Global LLC), South Atlanta`,
    ].join("\n"),
  };
}

/** Sent when the owner marks the deposit paid. Never throws. */
export async function notifyCustomerDepositPaid(
  lead: CustomerLeadInput,
  depositCents: number,
): Promise<boolean> {
  const { subject, text } = buildDepositPaidEmail(lead, depositCents);
  return sendEmail({
    to: lead.email,
    subject,
    text,
    replyTo: process.env.OWNER_EMAIL || undefined,
  });
}

export interface QuoteReadyInput extends CustomerLeadInput {
  quoteAmountCents: number;
  depositAmountCents: number;
  quoteUrl: string;
}

export function buildQuoteReadyEmail(input: QuoteReadyInput): {
  subject: string;
  text: string;
} {
  const ref = orderRef(input.id);
  const balance = Math.max(
    0,
    input.quoteAmountCents - input.depositAmountCents,
  );
  const junk = input.service === "junk";
  return {
    subject: `Your S7 quote is ready (${ref}) — ${formatCents(input.quoteAmountCents)} all-in`,
    text: [
      `Hi ${input.name},`,
      ``,
      `Your final all-in quote for ${serviceLabel(input.service)} (${ref}) is ${formatCents(input.quoteAmountCents)}${junk ? ", disposal confirmed in this total" : ""}.`,
      ``,
      `Review and accept your quote here:`,
      input.quoteUrl,
      ``,
      `Accepting takes you to pay the ${formatCents(input.depositAmountCents)} deposit, which is credited toward your total. Balance due on completion: ${formatCents(balance)} (Cash, Cash App, or Venmo). No deposit is due until you accept — if the quote doesn't work for you, just reply and tell us.`,
      ``,
      `This link is personal to your booking and expires in 14 days. Need to reschedule or cancel? Reply with your booking reference (${ref}) — reschedule 24+ hours before your arrival window.`,
      `Terms: ${SITE_URL}/terms · Cancellation: ${SITE_URL}/cancellation · Waiver: ${SITE_URL}/waiver`,
      ``,
      `— S7 Maps & Moving (S7 Global LLC), South Atlanta`,
    ].join("\n"),
  };
}

/** Sent when the owner sends a quote from the dashboard. Never throws. */
export async function notifyCustomerQuoteReady(
  input: QuoteReadyInput,
): Promise<boolean> {
  const { subject, text } = buildQuoteReadyEmail(input);
  return sendEmail({
    to: input.email,
    subject,
    text,
    replyTo: process.env.OWNER_EMAIL || undefined,
  });
}
