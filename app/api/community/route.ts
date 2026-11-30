import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { createMessage, listMessages } from "@/lib/community";
import { cleanMessage, MAX_MESSAGE_LENGTH } from "@/lib/community-rules";

export const dynamic = "force-dynamic";

/** Community chat is members-only: reading and posting both need an
 * account, which keeps spam and drive-by posts out. */

export async function GET(): Promise<NextResponse> {
  const user = await auth.getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  const messages = await listMessages();
  return NextResponse.json({
    messages: messages.map((m) => ({
      id: m.id,
      authorName: m.authorName,
      body: m.body,
      createdAt: m.createdAt,
      mine: m.userId === user.id,
    })),
  });
}

const postSchema = z.object({
  body: z.string().max(MAX_MESSAGE_LENGTH + 100),
});

export async function POST(req: Request): Promise<NextResponse> {
  const user = await auth.getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = postSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Message is too long." }, { status: 400 });
  }
  const body = cleanMessage(parsed.data.body);
  if (body === null) {
    return NextResponse.json(
      { error: `Write a message between 1 and ${MAX_MESSAGE_LENGTH} characters.` },
      { status: 400 },
    );
  }
  const message = await createMessage(user, body);
  return NextResponse.json({ ok: true, id: message.id }, { status: 201 });
}
