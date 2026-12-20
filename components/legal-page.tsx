import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL_LAST_UPDATED, LEGAL_LINKS } from "@/lib/legal";

export interface LegalSection {
  heading: string;
  body: ReactNode;
}

/** Shared shell for /terms, /privacy, /cancellation, /waiver. */
export function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <article className="mx-auto grid max-w-3xl gap-6">
      <header className="grid gap-2">
        <h1 className="text-3xl font-extrabold">{title}</h1>
        <p className="text-sm text-slate-400">
          S7 Maps &amp; Moving (S7 Global LLC) · South Atlanta, Georgia ·
          Last updated {LEGAL_LAST_UPDATED}
        </p>
        <p className="text-slate-300">{intro}</p>
      </header>
      {sections.map((section) => (
        <section key={section.heading} className="grid gap-2">
          <h2 className="text-lg font-bold text-slate-100">
            {section.heading}
          </h2>
          <div className="grid gap-2 text-sm leading-relaxed text-slate-300">
            {section.body}
          </div>
        </section>
      ))}
      <footer className="grid gap-2 border-t border-slate-800 pt-4 text-sm text-slate-400">
        <p>
          Questions about these terms? Reply to your quote or confirmation
          email with your booking reference, or track your request from your
          account on this site.
        </p>
        <nav className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Legal">
          {LEGAL_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-cyan-300 hover:text-cyan-200"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="text-xs text-slate-500">
          These pages explain how S7 Maps &amp; Moving works in plain
          English. They are not legal advice. S7 Global LLC recommends
          having them reviewed by a Georgia attorney, and you may do the
          same before booking.
        </p>
      </footer>
    </article>
  );
}
