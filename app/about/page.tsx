import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About — S7 Maps & Moving",
  description:
    "S7 Maps & Moving is an owner-run S7 Global business based in Atlanta: Maps setup for local shops nationwide, and moving, delivery, and junk removal across Metro Atlanta.",
};

export default function AboutPage() {
  return (
    <div className="grid gap-10">
      <div className="grid gap-2">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
          About
        </p>
        <h1 className="text-4xl font-extrabold uppercase tracking-tight text-slate-50 sm:text-5xl">
          One owner. One standard.
        </h1>
      </div>
      <div className="grid max-w-3xl gap-4 text-lg text-slate-300">
        <p>
          S7 Maps &amp; Moving is an S7 Global business run by its owner,
          Marquez — based in Atlanta, working nationwide. It exists for one
          reason: local shops and local people were getting lost — shops
          invisible on the maps their customers actually use, and moves
          bogged down in phone tag, vague prices, and no-shows.
        </p>
        <p>
          So S7 runs on a simple standard. Every price is published before
          you book. Every order is personally approved by the owner. Every
          customer tracks their job from their own account — status,
          balance, and receipts in one place, day or night. No call centers,
          no phone tag, no runaround.
        </p>
        <p>
          Two divisions, never mixed up: <strong className="text-slate-100">Get
          Found</strong> — Google Business Profile and Apple Maps setup for
          local shops anywhere in the US, done remotely. And{" "}
          <strong className="text-slate-100">Get It Moved</strong> — moving,
          delivery, and junk removal crews across Metro Atlanta.
        </p>
        <p>
          That&apos;s the whole pitch: clear prices, secure payment instructions sent after your quote is
          approved, and a real person accountable for your job from the first
          tap to the final receipt.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/book?service=junk" className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
          Book Junk Removal
        </Link>
        <Link
          href="/pricing"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "uppercase")}
        >
          See pricing
        </Link>
      </div>
    </div>
  );
}
