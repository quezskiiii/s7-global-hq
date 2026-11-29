import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isOwner } from "@/lib/owner";
import { getSettings, saveSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const user = await auth.getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!isOwner(user)) {
    return NextResponse.json({ error: "Owner access only." }, { status: 403 });
  }
  return NextResponse.json({ settings: await getSettings() });
}

const schema = z.object({
  businessPhone: z.string().trim().min(1, "Business phone is required."),
  rate1Cents: z.number().int().nonnegative(),
  rate2Cents: z.number().int().nonnegative(),
  rate3Cents: z.number().int().nonnegative(),
  depositCents: z.number().int().nonnegative(),
  payDepositUrl: z.string().trim().max(500),
  payBalanceUrl: z.string().trim().max(500),
  payBasicUrl: z.string().trim().max(500),
  payCareUrl: z.string().trim().max(500),
  payMovingUrl: z.string().trim().max(500),
});

export async function POST(req: Request): Promise<NextResponse> {
  const user = await auth.getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!isOwner(user)) {
    return NextResponse.json({ error: "Owner access only." }, { status: 403 });
  }
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings." }, { status: 400 });
  }
  await saveSettings(parsed.data);
  return NextResponse.json({ ok: true, settings: parsed.data });
}
