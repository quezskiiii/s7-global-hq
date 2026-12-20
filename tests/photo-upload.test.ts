import { describe, expect, it } from "vitest";
import {
  MAX_SELECTED_BYTES,
  MAX_STORED_BYTES,
  sniffPhotoKind,
  validateSelectedPhoto,
  validateStoredPhoto,
} from "@/lib/photo-rules";
import { issueUploadToken, verifyUploadToken } from "@/lib/upload-token";

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46]);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const WEBP = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x24, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
]);
const HEIC = new Uint8Array([
  0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63,
]);

describe("photo validation", () => {
  it("sniffs accepted formats by magic bytes", () => {
    expect(sniffPhotoKind(JPEG)).toBe("jpeg");
    expect(sniffPhotoKind(PNG)).toBe("png");
    expect(sniffPhotoKind(WEBP)).toBe("webp");
    expect(sniffPhotoKind(HEIC)).toBe("heic");
  });

  it("rejects non-photo bytes even with a photo name", () => {
    const exe = new Uint8Array([0x4d, 0x5a, 0x90, 0, 3, 0, 0, 0]);
    expect(sniffPhotoKind(exe)).toBeNull();
    expect(validateStoredPhoto(exe)).toHaveProperty("error");
  });

  it("enforces stored size cap and empty files", () => {
    expect(validateStoredPhoto(JPEG)).toEqual({ kind: "jpeg" });
    expect(validateStoredPhoto(new Uint8Array(0))).toHaveProperty("error");
    const big = new Uint8Array(MAX_STORED_BYTES + 1);
    big.set(JPEG);
    expect(validateStoredPhoto(big)).toHaveProperty("error");
  });

  it("validates customer selection type and 10MB cap", () => {
    expect(
      validateSelectedPhoto({ name: "couch.jpg", type: "image/jpeg", size: 5000 }),
    ).toBeNull();
    expect(
      validateSelectedPhoto({ name: "IMG_1.HEIC", type: "", size: 5000 }),
    ).toBeNull();
    expect(
      validateSelectedPhoto({ name: "notes.pdf", type: "application/pdf", size: 5000 }),
    ).toMatch(/supported photo/);
    expect(
      validateSelectedPhoto({
        name: "huge.jpg",
        type: "image/jpeg",
        size: MAX_SELECTED_BYTES + 1,
      }),
    ).toMatch(/10MB/);
  });
});

describe("upload token", () => {
  it("verifies for the right lead and rejects others/tampering/expiry", () => {
    const now = 1_800_000_000_000;
    const token = issueUploadToken(42, now);
    expect(verifyUploadToken(token, 42, now + 1000)).toBe(true);
    expect(verifyUploadToken(token, 43, now + 1000)).toBe(false);
    expect(verifyUploadToken(`${token}x`, 42, now + 1000)).toBe(false);
    expect(verifyUploadToken(null, 42, now)).toBe(false);
    expect(verifyUploadToken(token, 42, now + 2 * 60 * 60 * 1000)).toBe(false);
  });
});
