import type { SessionUser } from "./auth";
import { ownerEmail } from "./owner";

/**
 * Dashboard access: the owner, plus team members the owner invited by
 * email. Settings and team management stay owner-only (see isOwner).
 * When OWNER_EMAIL is unset (local dev, previews), any signed-in user
 * passes — the same fallback as the owner gate.
 */
export function hasDashboardAccess(
  user: SessionUser | null,
  teamEmails: string[],
): boolean {
  if (!user) return false;
  const owner = ownerEmail();
  if (owner === null) return true;
  const email = user.email.toLowerCase();
  if (email === owner) return true;
  return teamEmails.some((e) => e.toLowerCase() === email);
}
