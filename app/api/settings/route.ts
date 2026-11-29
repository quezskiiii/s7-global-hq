import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const user = await auth.getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  return NextResponse.json({ settings: getSettings() });
}

const schema = z.object({
  businessPhone: z.string().trim().min(1, "Business phone is required."),
  rate1Cents: z.number().int().nonnegative(),
  rate2Cents: z.number().int().nonnegative(),
  rate3Cents: z.number().int().nonnegative(),
  depositCents: z.number().int().nonnegative(),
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
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings." }, { status: 400 });
  }
  saveSettings(parsed.data);
  return NextResponse.json({ ok: true, settings: parsed.data });
}
