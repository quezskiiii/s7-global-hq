import { isService, SERVICE_LABELS } from "@/lib/domain";
import { formatCents } from "@/lib/utils";

/**
 * Owner email notifications for new requests, sent through Resend.
 *
 * Optional by design: when RESEND_API_KEY or OWNER_EMAIL is not set,
 * notifications silently skip (local dev, previews) and a request is
 * NEVER failed because an email could not be sent. The sender is
 * Resend's onboarding address, which delivers to the account owner's
 * inbox — exactly where these alerts go. Customer-facing mail waits
 * for a verified sending domain.
 */

const DASHBOARD_URL = "https://s7-maps-moving.vercel.app/dashboard";
const FROM = "S7 Maps & Moving <onboarding@resend.dev>";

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

export function buildLeadEmail(lead: LeadNoticeInput): {
  subject: string;
  text: string;
} {
  const serviceLabel = isService(lead.service)
    ? SERVICE_LABELS[lead.service]
    : lead.service;
  const subject = `New S7 request #${lead.id} — ${serviceLabel} — ${lead.name}`;
  const lines = [
    `New request just landed on S7 Maps & Moving.`,
    ``,
    `Service: ${serviceLabel}`,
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
    `Approve and work it here: ${DASHBOARD_URL}`,
  ].filter((line) => line !== "");
  return { subject, text: lines.join("\n") };
}

/** Returns true when an email was sent. Never throws. */
export async function notifyNewLead(lead: LeadNoticeInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const owner = process.env.OWNER_EMAIL;
  if (!apiKey || !owner) return false;
  try {
    const { subject, text } = buildLeadEmail(lead);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: FROM, to: [owner], subject, text }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
