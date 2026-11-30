/** Pure rules for community chat messages (shared by API + tests). */

export const MAX_MESSAGE_LENGTH = 500;

/** Returns the cleaned message, or null when it is empty or too long. */
export function cleanMessage(raw: string): string | null {
  const body = raw.trim().replace(/\s+\n/g, "\n");
  if (body === "" || body.length > MAX_MESSAGE_LENGTH) return null;
  return body;
}
