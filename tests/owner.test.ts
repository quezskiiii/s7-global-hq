import { afterEach, describe, expect, it } from "vitest";
import { isOwner, ownerEmail } from "../lib/owner";
import type { SessionUser } from "../lib/auth";

const owner: SessionUser = {
  id: 1,
  email: "marquezspencervip@gmail.com",
  name: "Marquez",
};
const other: SessionUser = {
  id: 2,
  email: "someone@example.com",
  name: "Someone",
};

afterEach(() => {
  delete process.env.OWNER_EMAIL;
  delete process.env.DATABASE_URL;
});

describe("owner gate", () => {
  it("rejects a null user", () => {
    expect(isOwner(null)).toBe(false);
  });

  it("allows any signed-in user when OWNER_EMAIL is unset on a local file DB", () => {
    delete process.env.OWNER_EMAIL;
    process.env.DATABASE_URL = "file:/tmp/maps.db";
    expect(ownerEmail()).toBeNull();
    expect(isOwner(other)).toBe(true);
  });

  it("fails closed when OWNER_EMAIL is unset on a remote DB", () => {
    delete process.env.OWNER_EMAIL;
    process.env.DATABASE_URL = "libsql://db.turso.io";
    expect(isOwner(other)).toBe(false);
  });

  it("allows only the owner when OWNER_EMAIL is set", () => {
    process.env.OWNER_EMAIL = "marquezspencervip@gmail.com";
    expect(isOwner(owner)).toBe(true);
    expect(isOwner(other)).toBe(false);
  });

  it("matches the owner email case-insensitively", () => {
    process.env.OWNER_EMAIL = "MarquezSpencerVIP@Gmail.com";
    expect(isOwner(owner)).toBe(true);
  });
});
