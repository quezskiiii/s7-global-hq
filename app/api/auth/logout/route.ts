import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function POST(): Promise<NextResponse> {
  await auth.signOut();
  return NextResponse.json({ ok: true });
}
