"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS, type NavLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

function isActive(pathname: string, link: NavLink): boolean {
  if (link.external) return false;
  return pathname === link.href || pathname.startsWith(`${link.href}/`);
}

export function DesktopNav() {
  const pathname = usePathname();
  return (
    <>
      {NAV_LINKS.map((item) => {
        const active = isActive(pathname, item);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative hidden rounded-full border px-3 py-2 font-semibold transition-all duration-300 ease-out motion-reduce:transition-none lg:block",
              "after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-left after:rounded-full after:bg-cyan-400 after:transition-transform after:duration-300 after:ease-out motion-reduce:after:transition-none",
              active
                ? "border-cyan-400 bg-cyan-500/20 text-cyan-200 after:scale-x-100"
                : "border-cyan-300/25 text-slate-200 after:scale-x-0 hover:-translate-y-px hover:bg-navy-800 hover:text-cyan-300 hover:after:scale-x-100",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

export function MobileMenu({ accountHref, accountLabel }: { accountHref: string; accountLabel: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const links = [...NAV_LINKS, { label: accountLabel, href: accountHref }];

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const bar = "block h-0.5 w-5 rounded-full bg-current transition-all duration-300 ease-out motion-reduce:transition-none";
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="grid h-10 w-10 place-items-center rounded-full border border-cyan-300/25 text-slate-100 transition-colors duration-300 hover:bg-navy-800 motion-reduce:transition-none"
      >
        <span className="grid gap-[5px]" aria-hidden="true">
          <span className={cn(bar, open && "translate-y-[7px] rotate-45")} />
          <span className={cn(bar, open && "scale-x-0 opacity-0")} />
          <span className={cn(bar, open && "-translate-y-[7px] -rotate-45")} />
        </span>
      </button>
      <nav
        aria-label="Mobile"
        aria-hidden={!open}
        className={cn(
          "absolute inset-x-0 top-full grid gap-1 overflow-hidden border-b border-cyan-300/25 bg-navy-950 px-4 shadow-xl shadow-black/40",
          "transition-all duration-300 ease-out motion-reduce:transition-none",
          open
            ? "visible max-h-[32rem] translate-y-0 py-3 opacity-100"
            : "invisible max-h-0 -translate-y-2 py-0 opacity-0",
        )}
      >
        {links.map((item, i) => (
          <Link
            key={item.label}
            href={item.href}
            tabIndex={open ? undefined : -1}
            aria-current={isActive(pathname, item) ? "page" : undefined}
            onClick={() => setOpen(false)}
            style={{ transitionDelay: open ? `${i * 45}ms` : "0ms" }}
            className={cn(
              "rounded-lg px-3 py-2.5 font-semibold transition-all duration-300 ease-out motion-reduce:transition-none",
              open ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0",
              isActive(pathname, item)
                ? "bg-cyan-500/20 text-cyan-200"
                : "text-slate-200 hover:bg-navy-800 active:bg-navy-800",
            )}
          >
            {item.label}
          </Link>
        ))}
        <Link
          href="/book?service=junk"
          tabIndex={open ? undefined : -1}
          onClick={() => setOpen(false)}
          style={{ transitionDelay: open ? `${links.length * 45}ms` : "0ms" }}
          className={cn(
            "mt-1 rounded-full bg-cyan-500 px-3 py-3 text-center font-extrabold uppercase text-slate-950 transition-all duration-300 ease-out motion-reduce:transition-none",
            open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
          )}
        >
          Book Junk Removal
        </Link>
      </nav>
    </div>
  );
}
