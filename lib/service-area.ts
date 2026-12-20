/**
 * Core South Atlanta service area for junk/moving bookings.
 * Editable allowlist — add ZIPs here as the territory grows.
 * College Park, East Point, Hapeville, South Fulton, SW Atlanta.
 */
export const CORE_SERVICE_ZIPS: readonly string[] = [
  "30331", // SW Atlanta / Greenbriar (home base)
  "30337", // College Park
  "30344", // East Point
  "30349", // South Fulton / College Park
  "30336", // West Atlanta / Fulton Industrial
  "30354", // Hapeville / airport
  "30213", // Fairburn
  "30291", // Union City
  "30310", // West End / SW Atlanta
  "30311", // SW Atlanta
  "30314", // West Atlanta
  "30315", // South Atlanta
  "30268", // Palmetto
  "30272", // Red Oak
  "30274", // Riverdale
  "30296", // Riverdale / Forest Park edge
];

const ZIP_RE = /^\d{5}(-\d{4})?$/;

/** Returns the 5-digit ZIP, or null when the format is invalid. */
export function normalizeZip(raw: string): string | null {
  const trimmed = raw.trim();
  if (!ZIP_RE.test(trimmed)) return null;
  return trimmed.slice(0, 5);
}

export function isValidZip(raw: string): boolean {
  return normalizeZip(raw) !== null;
}

/** True when the ZIP is in the core area. Invalid ZIPs are not core. */
export function isCoreServiceZip(raw: string): boolean {
  const zip = normalizeZip(raw);
  return zip !== null && CORE_SERVICE_ZIPS.includes(zip);
}
