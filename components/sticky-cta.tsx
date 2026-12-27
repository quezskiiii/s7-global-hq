"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronUp, MapPin, Truck } from "lucide-react";

/** Routes where the sticky bar must never cover the work: forms, auth,
 * account, and the owner dashboard. */
const HIDDEN_PREFIXES = [
  "/book",
  "/intake",
  "/login",
  "/register",
  "/account",
  "/dashboard",
  "/receipt",
];

export function StickyCta() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  if (HIDDEN_PREFIXES.some((p) => pathname.startsWith(p))) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cyan-500/30 bg-navy-900/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      {open && (
        <div className="grid gap-2 px-4 pb-2 pt-3">
          <Link
            href="/book?service=junk"
            className="flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#1E7BFF] to-[#19C2E6] px-4 py-3 text-[15px] font-bold text-white"
          >
            <Truck className="h-5 w-5" aria-hidden /> Book Junk Removal — $50 Deposit
          </Link>
          <Link
            href="/book"
            className="flex items-center justify-center gap-2 rounded-md border border-slate-600 bg-navy-800 px-4 py-3 text-[15px] font-bold text-slate-100"
          >
            <MapPin className="h-5 w-5" aria-hidden /> Moving Labor &amp; More
          </Link>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span>
          <span className="block text-sm font-extrabold uppercase tracking-wide text-slate-50">
            Need junk gone?
          </span>
          <span className="block text-xs text-slate-400">
            Junk removal &amp; cleanouts — South Atlanta.
          </span>
        </span>
        <span className="flex items-center gap-1 rounded-md bg-gradient-to-r from-[#1E7BFF] to-[#19C2E6] px-4 py-2.5 text-sm font-bold uppercase text-white">
          Book Now
          <ChevronUp
            className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden
          />
        </span>
      </button>
    </div>
  );
}
