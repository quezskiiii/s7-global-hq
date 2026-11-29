import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isOwner } from "@/lib/owner";
import { addTeamMember, listTeamMembers, removeTeamMember } from "@/lib/team";

export const dynamic = "force-dynamic";

/** Team management is owner-only: team members can work the dashboard
 * but can never change who is on the team. */

async function requireOwner(): Promise<NextResponse | null> {
  const user = await auth.getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!isOwner(user)) {
    return NextResponse.json({ error: "Owner access only." }, { status: 403 });
  }
  return null;
}

export async function GET(): Promise<NextResponse> {
  const denied = await requireOwner();
  if (denied) return denied;
  const members = await listTeamMembers();
  return NextResponse.json({
    members: members.map((m) => ({ email: m.email, createdAt: m.createdAt })),
  });
}

const emailSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email."),
});

export async function POST(req: Request): Promise<NextResponse> {
  const denied = await requireOwner();
  if (denied) return denied;
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = emailSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }
  await addTeamMember(parsed.data.email);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request): Promise<NextResponse> {
  const denied = await requireOwner();
  if (denied) return denied;
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = emailSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }
  await removeTeamMember(parsed.data.email);
  return NextResponse.json({ ok: true });
}
