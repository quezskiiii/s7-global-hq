import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { hasDashboardAccess } from "@/lib/access";
import { canAdvance, isStage, toStage } from "@/lib/domain";
import { deleteLead, getLead, updateLead } from "@/lib/leads";
import { listTeamEmails } from "@/lib/team";
import {
  notifyCustomerApproved,
  notifyCustomerDepositPaid,
} from "@/lib/customer-email";
import { getSettings } from "@/lib/settings";

const patchSchema = z.object({
  stage: z.string().refine(isStage, "Invalid stage.").optional(),
  depositPaid: z.boolean().optional(),
  approved: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const user = await auth.getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!hasDashboardAccess(user, await listTeamEmails())) {
    return NextResponse.json(
      { error: "Dashboard access only." },
      { status: 403 },
    );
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
  const lead = await getLead(leadId);
  if (!lead) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }
  if (parsed.data.stage !== undefined) {
    const approvedAfter = parsed.data.approved ?? lead.approved;
    const allowed = canAdvance({
      approved: approvedAfter,
      from: toStage(lead.stage),
      to: toStage(parsed.data.stage),
    });
    if (!allowed) {
      return NextResponse.json(
        { error: "Approve this order before moving it forward." },
        { status: 400 },
      );
    }
  }
  await updateLead(leadId, parsed.data);
  // Customer emails on the two money-relevant flips (junk/moving only).
  // Senders never throw, so email can never fail the dashboard update.
  const labor = lead.service === "junk" || lead.service === "moving";
  if (labor && lead.email) {
    if (parsed.data.approved === true && !lead.approved) {
      await notifyCustomerApproved(lead);
    }
    if (parsed.data.depositPaid === true && !lead.depositPaid) {
      const settings = await getSettings();
      await notifyCustomerDepositPaid(lead, settings.depositCents);
    }
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const user = await auth.getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!hasDashboardAccess(user, await listTeamEmails())) {
    return NextResponse.json(
      { error: "Dashboard access only." },
      { status: 403 },
    );
  }
  const { id } = await params;
  const leadId = Number.parseInt(id, 10);
  if (!Number.isInteger(leadId)) {
    return NextResponse.json({ error: "Invalid lead id." }, { status: 400 });
  }
  const lead = await getLead(leadId);
  if (!lead) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }
  await deleteLead(leadId);
  return NextResponse.json({ ok: true });
}
