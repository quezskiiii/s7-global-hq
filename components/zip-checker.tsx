"use client";
import { useState } from "react";
import Link from "next/link";
import { isCoreServiceZip, normalizeZip } from "@/lib/service-area";
export function ZipChecker() {
  const [zip, setZip] = useState("");
  const valid = normalizeZip(zip) !== null;
  const core = valid && isCoreServiceZip(zip);
  return (
    <div className="grid gap-2 rounded-2xl border border-slate-800 bg-navy-900 p-4">
      <label htmlFor="zip-check" className="text-sm font-bold text-slate-100">Check your ZIP — quote back same business day, Mon–Sat 8am–8pm ET</label>
      <div className="flex gap-2">
        <input id="zip-check" inputMode="numeric" autoComplete="postal-code" placeholder="30331" value={zip} onChange={(e) => setZip(e.target.value)} className="min-h-11 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-base text-slate-50" />
        <Link href="/book?service=junk" className="inline-flex min-h-11 shrink-0 items-center rounded-lg bg-gradient-to-r from-[#1E7BFF] to-[#19C2E6] px-4 font-bold text-white">Get flat quote</Link>
      </div>
      {valid && (core
        ? <p className="text-sm font-semibold text-emerald-300">Yes — {normalizeZip(zip)} is in our core South Atlanta area.</p>
        : <p className="text-sm text-amber-300">{normalizeZip(zip)} is outside our core area — send photos anyway and we confirm availability + any travel fee in your quote.</p>)}
    </div>
  );
}
