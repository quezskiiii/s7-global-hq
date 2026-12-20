import Image from "next/image";
import Link from "next/link";
import { MessagesSquare } from "lucide-react";
import { auth } from "@/lib/auth";
import { isOwner } from "@/lib/owner";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LogoutButton } from "./logout-button";

const NAV_LINKS = [
  { label: "Services", href: "/#services" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
];

export async function Navbar() {
  const user = await auth.getSession();
  const owner = isOwner(user);
  return (
    <header className="sticky top-0 z-40">
      <div className="w-full bg-cyan-500 px-3 py-2 text-center text-[11px] font-extrabold uppercase leading-snug tracking-wide text-slate-950 sm:text-xs sm:tracking-widest">
        Now booking — Junk removal &amp; cleanouts in South Atlanta
        <span className="hidden sm:inline">&nbsp;|&nbsp;Moving, delivery &amp; Maps also available</span>
      </div>
      <div className="border-b border-cyan-300/25 bg-navy-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:h-16 sm:gap-4 sm:py-0">
          <Link
            href="/"
            className="flex items-center gap-2 font-display font-extrabold uppercase tracking-tight"
          >
            <Image
              src="/logo.svg"
              alt="S7 Maps & Moving logo"
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg"
            />
            <span className="whitespace-nowrap text-base sm:text-lg">
              S7 <span className="text-cyan-400">Maps</span> &amp; Moving
            </span>
          </Link>
          <nav className="flex items-center gap-1 text-sm sm:gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hidden rounded-full border border-cyan-300/25 px-3 py-2 font-semibold text-slate-200 hover:bg-navy-800 hover:text-cyan-300 md:block"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/community"
              className="hidden items-center gap-1 rounded-md px-3 py-2 text-slate-200 hover:bg-navy-800 lg:flex"
            >
              <MessagesSquare className="h-4 w-4" aria-hidden /> Community
            </Link>
            {user ? (
              <>
                {owner ? (
                  <Link
                    href="/dashboard"
                    className="rounded-md px-2 py-2 font-semibold text-cyan-300 hover:bg-navy-800 sm:px-3"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/account"
                    className="rounded-md px-2 py-2 font-semibold text-cyan-300 hover:bg-navy-800 sm:px-3"
                  >
                    My requests
                  </Link>
                )}
                <LogoutButton />
              </>
            ) : (
              <Link
                href="/login"
                className="hidden rounded-full border border-cyan-300/25 px-3 py-2 text-slate-200 hover:bg-navy-800 sm:block"
              >
                Sign in
              </Link>
            )}
            <Link
              href="/book?service=junk"
              className={cn(buttonVariants({ size: "sm" }), "ml-1 h-10 shrink-0 whitespace-nowrap px-3 text-xs uppercase sm:px-4 sm:text-sm")}
            >
              Book Junk Removal
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
