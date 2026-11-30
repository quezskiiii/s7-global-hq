import { desc, eq } from "drizzle-orm";
import { getDb } from "./db";
import { communityMessages, type CommunityMessage } from "./db/schema";
import type { SessionUser } from "./auth";

const LIST_LIMIT = 100;

export async function listMessages(): Promise<CommunityMessage[]> {
  const db = await getDb();
  return db
    .select()
    .from(communityMessages)
    .orderBy(desc(communityMessages.id))
    .limit(LIST_LIMIT);
}

export async function createMessage(
  user: SessionUser,
  body: string,
): Promise<CommunityMessage> {
  const db = await getDb();
  return db
    .insert(communityMessages)
    .values({
      userId: user.id,
      authorName: user.name,
      body,
      createdAt: Date.now(),
    })
    .returning()
    .get();
}

export async function getMessage(id: number): Promise<CommunityMessage | null> {
  const db = await getDb();
  const row = await db
    .select()
    .from(communityMessages)
    .where(eq(communityMessages.id, id))
    .get();
  return row ?? null;
}

export async function deleteMessage(id: number): Promise<void> {
  const db = await getDb();
  await db.delete(communityMessages).where(eq(communityMessages.id, id)).run();
}
