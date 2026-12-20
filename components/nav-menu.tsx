"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { MOBILE_EXTRA_LINKS, NAV_LINKS, type NavLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

function isActive(pathname: string, link: NavLink): boolean {
  if (link.external) return false;
  return pathname === link.href || pathname.startsWith(`${link.href}/`);
}

const linkClass = (active: boolean) =>
  cn(
    "rounded-full border px-3 py-2 font-semibold",
    active
      ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
      : "border-cyan-300/25 text-slate-200 hover:bg-navy-800 hover:text-cyan-300",
  );

export function DesktopNav() {
  const pathname = usePathname();
  return (
    <>
      {NAV_LINKS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(pathname, item) ? "page" : undefined}
          className={cn(linkClass(isActive(pathname, item)), "hidden lg:block")}
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}

export function MobileMenu({ accountHref, accountLabel }: { accountHref: string; accountLabel: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const links = [
    ...NAV_LINKS,
    ...MOBILE_EXTRA_LINKS,
    { label: accountLabel, href: accountHref },
  ];
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="rounded-full border border-cyan-300/25 p-2 text-slate-100"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {open && (
        <nav
          aria-label="Mobile"
          className="absolute inset-x-0 top-full grid gap-1 border-b border-cyan-300/25 bg-navy-950 px-4 py-3"
        >
          {links.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActive(pathname, item) ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={cn(
                "rounded-lg px-3 py-2.5 font-semibold",
                isActive(pathname, item)
                  ? "bg-cyan-500/20 text-cyan-200"
                  : "text-slate-200 hover:bg-navy-800",
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/book?service=junk"
            onClick={() => setOpen(false)}
            className="mt-1 rounded-full bg-cyan-500 px-3 py-3 text-center font-extrabold uppercase text-slate-950"
          >
            Book Junk Removal
          </Link>
        </nav>
      )}
    </div>
  );
}
