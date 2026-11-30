import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { hasDashboardAccess } from "@/lib/access";
import { listTeamEmails } from "@/lib/team";
import { deleteMessage, getMessage } from "@/lib/community";

export const dynamic = "force-dynamic";

/** Authors can delete their own messages; owner/team can delete any
 * message (moderation). */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const user = await auth.getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  const { id } = await params;
  const messageId = Number(id);
  if (!Number.isInteger(messageId) || messageId <= 0) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }
  const message = await getMessage(messageId);
  if (!message) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }
  const mine = message.userId === user.id;
  if (!mine && !hasDashboardAccess(user, await listTeamEmails())) {
    return NextResponse.json({ error: "Not your message." }, { status: 403 });
  }
  await deleteMessage(messageId);
  return NextResponse.json({ ok: true });
}
