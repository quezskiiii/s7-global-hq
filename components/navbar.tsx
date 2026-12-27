import Image from "next/image";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { isOwner } from "@/lib/owner";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LogoutButton } from "./logout-button";
import { DesktopNav, MobileMenu } from "./nav-menu";


export async function Navbar() {
  const user = await auth.getSession();
  const owner = isOwner(user);
  return (
    <header className="sticky top-0 z-40">
      <div className="w-full border-b border-[#E8B33C]/20 bg-[#0A1219] px-3 py-1.5 text-center text-[11px] font-semibold uppercase leading-snug tracking-wide text-[#E8B33C] sm:text-xs sm:tracking-widest">
        Now booking Mon-Sat — Junk removal &amp; cleanouts in South Atlanta
        <span className="hidden sm:inline">&nbsp;|&nbsp;Moving, delivery &amp; Maps also available</span>
      </div>
      <div className="relative border-b border-[#E8B33C]/25 bg-[#0A1219]/90 shadow-[0_12px_32px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:h-16 sm:gap-4 sm:py-0">
          <Link
            href="/"
            className="flex items-center gap-2 font-display font-extrabold uppercase tracking-tight"
          >
            <Image
              src="/main-logo.svg"
              alt="S7 Global Solutions logo"
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg"
            />
            <span className="whitespace-nowrap text-base sm:text-lg">
              S7 <span className="text-[#E8B33C]">Global</span> Solutions
            </span>
          </Link>
          <nav className="flex items-center gap-1 text-sm sm:gap-2">
            <DesktopNav />
            {user ? (
              <>
                {owner ? (
                  <Link
                    href="/dashboard"
                    className="rounded-full px-2 py-2 font-semibold text-cyan-300 transition-colors hover:bg-navy-800 sm:px-3"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/account"
                    className="rounded-full px-2 py-2 font-semibold text-cyan-300 transition-colors hover:bg-navy-800 sm:px-3"
                  >
                    My requests
                  </Link>
                )}
                <LogoutButton />
              </>
            ) : (
              <Link
                href="/login"
                className="hidden rounded-full border border-cyan-300/25 px-3 py-2 font-semibold text-slate-200 transition-colors hover:border-cyan-300/60 hover:bg-navy-800 sm:block"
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
            <MobileMenu
              accountHref={user ? (owner ? "/dashboard" : "/account") : "/login"}
              accountLabel={user ? (owner ? "Dashboard" : "My requests") : "Sign in"}
            />
          </nav>
        </div>
      </div>
    </header>
  );
}
