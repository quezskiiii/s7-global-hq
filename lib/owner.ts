import type { SessionUser } from "./auth";

/**
 * Owner gate. When OWNER_EMAIL is set (production), only that account can
 * use the dashboard, the leads API, and business settings — customers never
 * need an account at all (intake and booking are public forms).
 *
 * When OWNER_EMAIL is unset, the gate stays open ONLY on a local file
 * database (local dev and previews, which use file: URLs and the demo
 * seed). On any remote database the gate fails CLOSED: a missing
 * OWNER_EMAIL must never turn every signed-in customer into the owner.
 */
export function ownerEmail(): string | null {
  const v = process.env.OWNER_EMAIL?.trim().toLowerCase();
  return v ? v : null;
}

/** True when the open dev fallback applies (no owner set + local file DB). */
export function devFallbackOpen(): boolean {
  if (ownerEmail() !== null) return false;
  const url = process.env.DATABASE_URL ?? "";
  return url.startsWith("file:");
}

export function isOwner(user: SessionUser | null): boolean {
  if (!user) return false;
  const owner = ownerEmail();
  if (owner !== null) return user.email.toLowerCase() === owner;
  return devFallbackOpen();
}
