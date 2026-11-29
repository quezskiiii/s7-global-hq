import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { teamMembers, type TeamMember } from "./db/schema";

/** Team invitations are an email allowlist: the owner adds an email, and
 * that person gets dashboard access as soon as they register/sign in
 * with the same email. No email is sent by the app — the owner tells
 * them, and access is automatic on sign-in. */

export async function listTeamMembers(): Promise<TeamMember[]> {
  const db = await getDb();
  return db.select().from(teamMembers).all();
}

export async function listTeamEmails(): Promise<string[]> {
  const rows = await listTeamMembers();
  return rows.map((r) => r.email);
}

export async function addTeamMember(email: string): Promise<void> {
  const db = await getDb();
  await db
    .insert(teamMembers)
    .values({ email: email.trim().toLowerCase(), createdAt: Date.now() })
    .onConflictDoNothing({ target: teamMembers.email })
    .run();
}

export async function removeTeamMember(email: string): Promise<void> {
  const db = await getDb();
  await db
    .delete(teamMembers)
    .where(eq(teamMembers.email, email.trim().toLowerCase()))
    .run();
}
