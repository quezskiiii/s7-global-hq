import { createHmac, timingSafeEqual } from "crypto";

/**
 * Signed token for the customer quote link (/quote/S7-0007?token=...).
 * Bound to the lead id AND the quote+deposit amounts, so re-quoting a
 * different amount invalidates old links. The booking reference alone
 * never authorizes viewing or paying a quote. Server-only.
 */
const TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days to accept a quote

function secret(): string {
  // Same dev-only fallback pattern as lib/auth.ts / lib/upload-token.ts;
  // production sets SESSION_SECRET.
  return process.env.SESSION_SECRET ?? "dev-only-placeholder-change-me";
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export interface QuoteTokenSubject {
  leadId: number;
  quoteAmountCents: number;
  depositAmountCents: number;
}

export function issueQuoteToken(
  subject: QuoteTokenSubject,
  now = Date.now(),
): string {
  const payload = [
    subject.leadId,
    subject.quoteAmountCents,
    subject.depositAmountCents,
    now + TTL_MS,
  ].join(".");
  return `${payload}.${sign(payload)}`;
}

export function verifyQuoteToken(
  token: string | null | undefined,
  subject: QuoteTokenSubject,
  now = Date.now(),
): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 5) return false;
  const [idPart = "", quotePart = "", depositPart = "", expPart = "", sig = ""] =
    parts;
  if (Number(idPart) !== subject.leadId) return false;
  if (Number(quotePart) !== subject.quoteAmountCents) return false;
  if (Number(depositPart) !== subject.depositAmountCents) return false;
  const exp = Number(expPart);
  if (!Number.isFinite(exp) || exp < now) return false;
  const expected = sign(`${idPart}.${quotePart}.${depositPart}.${expPart}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
