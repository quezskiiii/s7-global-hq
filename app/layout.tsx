import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { StickyCta } from "@/components/sticky-cta";
import { SwRegister } from "@/components/sw-register";
import { LEGAL_LINKS } from "@/lib/legal";
import { THIRD_PARTY_DISCLOSURE } from "@/lib/disclosure";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});


export const metadata: Metadata = {
  title: "S7 Maps & Moving | Junk Removal, Moving Labor & Maps Setup",
  description:
    "Junk removal and cleanouts, moving labor, and local delivery across Metro Atlanta. Nationwide Google Business Profile and Apple Maps setup. S7 Maps & Moving is a service brand of S7 Global LLC.",
  icons: {
    icon: [{ url: "/logo.svg", type: "image/svg+xml" }],
    apple: "/logo.svg",
  },
  metadataBase: new URL("https://s7-maps-moving.vercel.app"),
  openGraph: {
    title: "S7 Maps & Moving | Atlanta Junk Removal & Moving Labor",
    description:
      "Junk removal, cleanouts, moving labor, and local delivery across Metro Atlanta. Nationwide Google Business Profile and Apple Maps setup.",
    url: "https://s7-maps-moving.vercel.app",
    siteName: "S7 Maps & Moving",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "S7 Maps & Moving | Atlanta Junk Removal & Moving Labor",
    description:
      "Hourly crew rates. Junk removal has a 2-hour minimum; disposal and dump fees are confirmed separately before work begins.",
  },
  appleWebApp: {
    capable: true,
    title: "S7 Maps & Moving",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0F",
};

const FOOTER_SERVICES = [
  { label: "Junk Removal & Cleanouts", href: "/services/junk" },
  { label: "Moving", href: "/services/moving" },
  { label: "Delivery", href: "/services/delivery" },
  { label: "Maps Setup", href: "/services/maps" },
];

const FOOTER_COMPANY = [
  { label: "Book Junk Removal", href: "/book?service=junk" },
      { label: "My Requests", href: "/account" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
  { label: "Get the App", href: "/get-app" },
  { label: "Community", href: "/community" },
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`dark ${inter.variable}`}>
      <body className="min-h-screen bg-navy-950 font-sans">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl px-4 pb-28 pt-8 md:pb-10">
          {children}
        </main>
        <footer className="border-t border-slate-800 pb-28 pt-10 md:pb-10">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 md:grid-cols-5">
            <div className="grid content-start gap-2 text-sm text-slate-400">
              <p className="font-display text-base font-extrabold uppercase tracking-tight text-slate-100">
                S7 <span className="text-cyan-300">Maps</span> &amp; Moving
              </p>
              <Image
                src="/global-logo.svg"
                alt="S7 Maps & Moving logo"
                width={44}
                height={44}
                className="h-11 w-11 rounded-lg"
              />
              <p>
                S7 Maps & Moving is a service brand of S7 Global LLC · Every request is
                reviewed by the owner during business hours and lands in one
                place.
              </p>
            </div>
            <nav className="grid content-start gap-2 text-sm" aria-label="Services">
              <p className="font-bold uppercase tracking-wide text-slate-200">
                Services
              </p>
              {FOOTER_SERVICES.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-slate-400 hover:text-cyan-300"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <nav className="grid content-start gap-2 text-sm" aria-label="Company">
              <p className="font-bold uppercase tracking-wide text-slate-200">
                Company
              </p>
              {FOOTER_COMPANY.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-slate-400 hover:text-cyan-300"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <nav className="grid content-start gap-2 text-sm" aria-label="Legal">
              <p className="font-bold uppercase tracking-wide text-slate-200">
                Legal
              </p>
              {LEGAL_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-slate-400 hover:text-cyan-300"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="grid content-start gap-2 text-sm text-slate-400">
              <p className="font-bold uppercase tracking-wide text-slate-200">
                Coverage
              </p>
              <p>
                Junk Removal · Moving · Delivery — Metro Atlanta only.
                <br />
                Maps Setup — nationwide, set up remotely.
              </p>
              <p className="text-xs text-slate-500">
                Moving is labor-only — you provide the truck. Junk removal has a 2-hour
                minimum; disposal and dump fees are confirmed separately with you
                before work starts. Google and Apple review timelines vary.
              </p>
            </div>
          </div>
          <p className="mx-auto mt-8 max-w-7xl px-4 text-xs leading-relaxed text-slate-500">{THIRD_PARTY_DISCLOSURE}</p>
        </footer>
        <StickyCta />
        <SwRegister />
      </body>
    </html>
  );
}
