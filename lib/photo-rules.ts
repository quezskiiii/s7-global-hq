/**
 * Photo upload rules shared by the booking form (client) and the
 * upload API (server). Pure functions only — safe to import anywhere.
 *
 * Customers may select photos up to 10MB each; the form compresses
 * decodable images before upload, so the server storage cap is lower
 * (serverless request bodies are limited and photos live in the DB
 * until a real object store is configured).
 */
export const MAX_PHOTOS = 10;
export const MAX_SELECTED_BYTES = 10 * 1024 * 1024; // per photo, at selection
export const MAX_STORED_BYTES = 3_500_000; // per photo, after compression

export const ACCEPTED_PHOTO_TYPES: Record<string, string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/heic": [".heic"],
  "image/heif": [".heif"],
};

export const PHOTO_ACCEPT_ATTR =
  "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif";

export type PhotoKind = "jpeg" | "png" | "webp" | "heic";

export function photoKindForType(contentType: string): PhotoKind | null {
  switch (contentType.toLowerCase()) {
    case "image/jpeg":
      return "jpeg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/heic":
    case "image/heif":
      return "heic";
    default:
      return null;
  }
}

export function photoKindForName(name: string): PhotoKind | null {
  const lower = name.toLowerCase();
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "jpeg";
  if (lower.endsWith(".png")) return "png";
  if (lower.endsWith(".webp")) return "webp";
  if (lower.endsWith(".heic") || lower.endsWith(".heif")) return "heic";
  return null;
}

/** Sniff the real format from magic bytes; null when not an accepted photo. */
export function sniffPhotoKind(bytes: Uint8Array): PhotoKind | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
  ) {
    return "png";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return "webp";
  }
  // HEIC/HEIF: ISO-BMFF box, "ftyp" at offset 4 with a HEIF brand.
  if (bytes.length >= 12) {
    const box = String.fromCharCode(...bytes.slice(4, 8));
    const brand = String.fromCharCode(...bytes.slice(8, 12));
    const heifBrands = ["heic", "heix", "hevc", "heis", "mif1", "msf1", "heim", "hevm"];
    if (box === "ftyp" && heifBrands.includes(brand)) return "heic";
  }
  return null;
}

export const CONTENT_TYPE_FOR_KIND: Record<PhotoKind, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
};

/**
 * Validate a customer-selected photo (before compression).
 * Returns an error message, or null when acceptable.
 */
export function validateSelectedPhoto(file: {
  name: string;
  type: string;
  size: number;
}): string | null {
  const kind = photoKindForType(file.type) ?? photoKindForName(file.name);
  if (!kind) {
    return `"${file.name}" isn't a supported photo — use JPG, PNG, WEBP, or HEIC.`;
  }
  if (file.size === 0) return `"${file.name}" looks empty.`;
  if (file.size > MAX_SELECTED_BYTES) {
    return `"${file.name}" is over 10MB — pick a smaller photo.`;
  }
  return null;
}

/**
 * Validate photo bytes on the server.
 */
export function validateStoredPhoto(
  bytes: Uint8Array,
): { kind: PhotoKind } | { error: string } {
  if (bytes.length === 0) return { error: "That photo was empty." };
  if (bytes.length > MAX_STORED_BYTES) {
    return {
      error:
        "That photo is too large after compression — try a smaller photo or JPG.",
    };
  }
  const kind = sniffPhotoKind(bytes);
  if (!kind) return { error: "That file isn't a JPG, PNG, WEBP, or HEIC photo." };
  return { kind };
}
