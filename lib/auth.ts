import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getDb } from "./db";
import { users } from "./db/schema";

export interface SessionUser {
  id: number;
  email: string;
  name: string;
}

/**
 * Auth provider interface. Milestone 1 ships LocalAuthProvider
 * (email/password + jose session cookie). To swap to Clerk or Supabase
 * Auth, implement this interface in a new provider and re-export it as
 * `auth` below — no page, route, or component changes are needed.
 */
export interface AuthProvider {
  register(name: string, email: string, password: string): Promise<SessionUser>;
  signIn(email: string, password: string): Promise<SessionUser>;
  signOut(): Promise<void>;
  getSession(): Promise<SessionUser | null>;
}

const COOKIE_NAME = "s7maps_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secretKey(): Uint8Array {
  // Dev-only placeholder so local dev runs out of the box; production must
  // set SESSION_SECRET (see .env.example). Not a real credential.
  const secret =
    process.env.SESSION_SECRET ?? "dev-only-placeholder-change-me";
  return new TextEncoder().encode(secret);
}

async function issueSession(user: SessionUser): Promise<void> {
  const token = await new SignJWT({ email: user.email, name: user.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

class LocalAuthProvider implements AuthProvider {
  async register(
    name: string,
    email: string,
    password: string,
  ): Promise<SessionUser> {
    const db = await getDb();
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .get();
    if (existing) throw new Error("An account with that email already exists.");
    const passwordHash = await bcrypt.hash(password, 10);
    const row = await db
      .insert(users)
      .values({ email, name, passwordHash, createdAt: Date.now() })
      .returning()
      .get();
    const user: SessionUser = { id: row.id, email: row.email, name: row.name };
    await issueSession(user);
    return user;
  }

  async signIn(email: string, password: string): Promise<SessionUser> {
    const db = await getDb();
    const row = await db.select().from(users).where(eq(users.email, email)).get();
    if (!row) throw new Error("Invalid email or password.");
    const ok = await bcrypt.compare(password, row.passwordHash);
    if (!ok) throw new Error("Invalid email or password.");
    const user: SessionUser = { id: row.id, email: row.email, name: row.name };
    await issueSession(user);
    return user;
  }

  async signOut(): Promise<void> {
    const store = await cookies();
    store.delete(COOKIE_NAME);
  }

  async getSession(): Promise<SessionUser | null> {
    const store = await cookies();
    const token = store.get(COOKIE_NAME)?.value;
    if (!token) return null;
    try {
      const { payload } = await jwtVerify(token, secretKey());
      const id = Number(payload.sub);
      const email = payload.email;
      const name = payload.name;
      if (!Number.isInteger(id) || typeof email !== "string") return null;
      return { id, email, name: typeof name === "string" ? name : "" };
    } catch {
      return null;
    }
  }
}

export const auth: AuthProvider = new LocalAuthProvider();

export function googleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}
