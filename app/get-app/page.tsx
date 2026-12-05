import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { InstallApp } from "@/components/install-app";
import { buttonVariants } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Get the App — S7 Maps & Moving",
  description:
    "Put S7 Maps & Moving on your home screen: track your requests, pay balances, and pull up receipts — full-screen, like a real app.",
};

const PERKS = [
  "Track every request live from the home screen",
  "Pay deposits and balances in two taps",
  "Receipts and order details always in your pocket",
  "No app store, no download wait — it installs from this page",
];

export default async function GetAppPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const user = await auth.getSession();
  const { welcome } = await searchParams;
  const justJoined = welcome === "1" && user;
  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <div className="grid gap-2 text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-400">
          {justJoined ? "You're in" : "Get the app"}
        </p>
        <h1 className="text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
          {justJoined
            ? "Now put S7 on your home screen"
            : "S7 Maps & Moving, as an app"}
        </h1>
        <p className="text-slate-300">
          {justJoined
            ? "Your account is ready. Add S7 to your home screen and your requests are always one tap away."
            : "No app store needed — S7 installs straight from your browser and opens full-screen, like a real app."}
        </p>
      </div>

      <InstallApp variant="page" />

      <ul className="grid gap-2 text-slate-300">
        {PERKS.map((perk) => (
          <li key={perk} className="flex gap-2">
            <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" aria-hidden />
            {perk}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap justify-center gap-3">
        {user ? (
          <Link href="/account" className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
            Go to my requests
          </Link>
        ) : (
          <>
            <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "uppercase")}>
              Create your account
            </Link>
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "uppercase")}
            >
              Sign in
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
