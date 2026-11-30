import type { SessionUser } from "./auth";
import { devFallbackOpen, ownerEmail } from "./owner";

/**
 * Dashboard access: the owner, plus team members the owner invited by
 * email. Settings and team management stay owner-only (see isOwner).
 * When OWNER_EMAIL is unset, the dev fallback matches the owner gate:
 * open only on a local file database, closed on any remote database.
 */
export function hasDashboardAccess(
  user: SessionUser | null,
  teamEmails: string[],
): boolean {
  if (!user) return false;
  const owner = ownerEmail();
  if (owner === null) return devFallbackOpen();
  const email = user.email.toLowerCase();
  if (email === owner) return true;
  return teamEmails.some((e) => e.toLowerCase() === email);
}
