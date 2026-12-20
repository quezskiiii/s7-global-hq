import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { hasDashboardAccess } from "@/lib/access";
import { isLaborService, orderRef } from "@/lib/domain";
import { getLead } from "@/lib/leads";
import { SITE_URL } from "@/lib/legal";
import { issueQuoteToken } from "@/lib/quote-token";
import { stripeConfigured } from "@/lib/stripe";
import { listTeamEmails } from "@/lib/team";

/** Dashboard-only: mint a fresh customer quote link (e.g. to text it
 * when the quote email did not land). Does not resend any email. */
export async function POST(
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
  if (!Number.isInteger(leadId) || leadId <= 0) {
    return NextResponse.json({ error: "Invalid lead id." }, { status: 400 });
  }
  const lead = await getLead(leadId);
  if (!lead) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }
  if (!isLaborService(lead.service) || lead.quoteSentAt === 0) {
    return NextResponse.json(
      { error: "Send a quote first, then copy the customer link." },
      { status: 400 },
    );
  }
  const token = issueQuoteToken({
    leadId,
    quoteAmountCents: lead.quoteAmountCents,
    depositAmountCents: lead.depositAmountCents,
  });
  return NextResponse.json({
    ok: true,
    quoteUrl: `${SITE_URL}/quote/${orderRef(leadId)}?token=${encodeURIComponent(token)}`,
    stripeConfigured: stripeConfigured(),
    manualMode: !stripeConfigured(),
  });
}
