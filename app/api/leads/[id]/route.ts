import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isStage } from "@/lib/domain";
import { updateLead } from "@/lib/leads";
import { isOwner } from "@/lib/owner";

const patchSchema = z.object({
  stage: z.string().refine(isStage, "Invalid stage.").optional(),
  depositPaid: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const user = await auth.getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!isOwner(user)) {
    return NextResponse.json({ error: "Owner access only." }, { status: 403 });
  }
  const { id } = await params;
  const leadId = Number.parseInt(id, 10);
  if (!Number.isInteger(leadId)) {
    return NextResponse.json({ error: "Invalid lead id." }, { status: 400 });
  }
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update." }, { status: 400 });
  }
  await updateLead(leadId, parsed.data);
  return NextResponse.json({ ok: true });
}
