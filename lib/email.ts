
/**
 * Email notifications sent through Resend: owner alerts for new
 * requests, plus customer confirmation / approval / deposit emails.
 *
 * Optional by design: when RESEND_API_KEY is not set, sends silently
 * skip (local dev, previews) and a request is NEVER failed because an
 * email could not be sent. The sender defaults to Resend's onboarding
 * address, which only reliably delivers to the Resend account owner's
 * inbox. For reliable customer delivery, verify a sending domain in
 * Resend (add its DKIM/SPF DNS records) and set EMAIL_FROM to an
 * address on that domain, e.g. EMAIL_FROM="S7 Maps & Moving
 * <bookings@yourdomain.com>". Until then customer sends are attempted
 * but delivery is not guaranteed.
 */

const DEFAULT_FROM = "S7 Maps & Moving <onboarding@resend.dev>";

/** From header: EMAIL_FROM env (bare address or "Name <addr>"), else default. */
export function emailFrom(): string {
  const configured = process.env.EMAIL_FROM?.trim();
  if (!configured) return DEFAULT_FROM;
  return configured.includes("<")
    ? configured
    : `S7 Maps & Moving <${configured}>`;
}

export interface SendInput {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

/** Returns true when Resend accepted the email. Never throws. */
export async function sendEmail(input: SendInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !input.to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: emailFrom(),
        to: [input.to],
        subject: input.subject,
        text: input.text,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

