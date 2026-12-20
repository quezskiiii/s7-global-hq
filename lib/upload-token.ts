import { createHmac, timingSafeEqual } from "crypto";

/**
 * Short-lived signed token authorizing photo uploads for ONE lead.
 * Issued in the booking response; the upload route requires it, so
 * strangers cannot attach photos to someone else's booking by guessing
 * lead ids. Server-only (node crypto).
 */
const TTL_MS = 60 * 60 * 1000; // 1 hour — plenty for one booking session

function secret(): string {
  // Same dev-only fallback pattern as lib/auth.ts; production sets
  // SESSION_SECRET.
  return process.env.SESSION_SECRET ?? "dev-only-placeholder-change-me";
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function issueUploadToken(leadId: number, now = Date.now()): string {
  const payload = `${leadId}.${now + TTL_MS}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyUploadToken(
  token: string | null,
  leadId: number,
  now = Date.now(),
): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [idPart = "", expPart = "", sig = ""] = parts;
  if (Number(idPart) !== leadId) return false;
  const exp = Number(expPart);
  if (!Number.isFinite(exp) || exp < now) return false;
  const expected = sign(`${idPart}.${expPart}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
