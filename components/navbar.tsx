import Link from "next/link";
import { MapPin, MessagesSquare, Truck } from "lucide-react";
import { auth } from "@/lib/auth";
import { isOwner } from "@/lib/owner";
import { LogoutButton } from "./logout-button";

export async function Navbar() {
  const user = await auth.getSession();
  const owner = isOwner(user);
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-lime-500 text-slate-950">
            <MapPin className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-lg">
            S7 <span className="text-cyan-400">Maps</span> &amp;{" "}
            <span className="text-lime-400">Moving</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm sm:gap-2">
          <Link
            href="/intake"
            className="hidden rounded-md px-3 py-2 text-slate-200 hover:bg-slate-800 sm:block"
          >
            Get on the Map
          </Link>
          <Link
            href="/book"
            className="hidden items-center gap-1 rounded-md px-3 py-2 text-slate-200 hover:bg-slate-800 sm:flex"
          >
            <Truck className="h-4 w-4" aria-hidden /> Book a Crew
          </Link>
          <Link
            href="/community"
            className="hidden items-center gap-1 rounded-md px-3 py-2 text-slate-200 hover:bg-slate-800 sm:flex"
          >
            <MessagesSquare className="h-4 w-4" aria-hidden /> Community
          </Link>
          {user ? (
            <>
              {owner ? (
                <Link
                  href="/dashboard"
                  className="rounded-md px-3 py-2 font-semibold text-cyan-300 hover:bg-slate-800"
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  href="/account"
                  className="rounded-md px-3 py-2 font-semibold text-cyan-300 hover:bg-slate-800"
                >
                  My requests
                </Link>
              )}
              <LogoutButton />
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-md px-3 py-2 text-slate-200 hover:bg-slate-800"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
