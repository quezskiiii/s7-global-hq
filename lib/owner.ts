import type { SessionUser } from "./auth";

/**
 * Owner gate. When OWNER_EMAIL is set (production), only that account can
 * use the dashboard, the leads API, and business settings — customers never
 * need an account at all (intake and booking are public forms). When it is
 * unset (local dev, previews), any signed-in user passes, as before.
 */
export function ownerEmail(): string | null {
  const v = process.env.OWNER_EMAIL?.trim().toLowerCase();
  return v ? v : null;
}

export function isOwner(user: SessionUser | null): boolean {
  if (!user) return false;
  const owner = ownerEmail();
  return owner === null || user.email.toLowerCase() === owner;
}
