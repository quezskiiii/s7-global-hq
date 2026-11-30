import { afterEach, describe, expect, it } from "vitest";
import { isOwner } from "@/lib/owner";
import { hasDashboardAccess } from "@/lib/access";
import type { SessionUser } from "@/lib/auth";

const owner: SessionUser = { id: 1, email: "owner@example.com", name: "Owner" };
const customer: SessionUser = { id: 2, email: "cust@example.com", name: "Cust" };
const mate: SessionUser = { id: 3, email: "mate@example.com", name: "Mate" };

const saved = { ...process.env };
afterEach(() => {
  process.env = { ...saved };
});

function env(ownerEmail: string | null, dbUrl: string) {
  if (ownerEmail === null) delete process.env.OWNER_EMAIL;
  else process.env.OWNER_EMAIL = ownerEmail;
  process.env.DATABASE_URL = dbUrl;
}

describe("owner gate with OWNER_EMAIL set (production shape)", () => {
  it("only the owner is owner; team gets dashboard but not settings", () => {
    env("owner@example.com", "libsql://db.turso.io");
    expect(isOwner(owner)).toBe(true);
    expect(isOwner(customer)).toBe(false);
    expect(isOwner(mate)).toBe(false);
    expect(hasDashboardAccess(owner, [])).toBe(true);
    expect(hasDashboardAccess(mate, ["mate@example.com"])).toBe(true);
    expect(hasDashboardAccess(customer, ["mate@example.com"])).toBe(false);
    expect(isOwner(null)).toBe(false);
    expect(hasDashboardAccess(null, [])).toBe(false);
  });
});

describe("dev fallback", () => {
  it("stays open on a local file database (previews / local dev)", () => {
    env(null, "file:/tmp/maps.db");
    expect(isOwner(customer)).toBe(true);
    expect(hasDashboardAccess(customer, [])).toBe(true);
  });

  it("fails CLOSED on a remote database when OWNER_EMAIL is missing", () => {
    env(null, "libsql://db.turso.io");
    expect(isOwner(customer)).toBe(false);
    expect(hasDashboardAccess(customer, [])).toBe(false);
  });
});
