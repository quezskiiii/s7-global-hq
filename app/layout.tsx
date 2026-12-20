import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Inter } from "next/font/google";
import "./globals.css";
import { DiscordLink } from "@/components/discord-link";
import { Navbar } from "@/components/navbar";
import { StickyCta } from "@/components/sticky-cta";
import { SwRegister } from "@/components/sw-register";
import { LEGAL_LINKS } from "@/lib/legal";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});


export const metadata: Metadata = {
  title: "S7 Junk Removal & Cleanouts — South Atlanta | S7 Maps & Moving",
  description:
    "Junk removal and property cleanouts across South Atlanta and Metro Atlanta, plus moving labor, delivery, and Google/Apple Maps setup nationwide. An S7 Global business.",
  icons: {
    icon: [{ url: "/logo.svg", type: "image/svg+xml" }],
    apple: "/logo.svg",
  },
  metadataBase: new URL("https://s7-maps-moving.vercel.app"),
  openGraph: {
    title: "S7 Junk Removal & Cleanouts — South Atlanta",
    description:
      "Send photos, get a flat quote. Junk removal and cleanouts across South Atlanta — deposit only after you approve your quote.",
    url: "https://s7-maps-moving.vercel.app",
    siteName: "S7 Maps & Moving",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "S7 Junk Removal & Cleanouts — South Atlanta",
    description:
      "Send photos, get a flat quote. Deposit only after you approve.",
  },
  appleWebApp: {
    capable: true,
    title: "S7 Maps",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A1219",
};

const FOOTER_SERVICES = [
  { label: "Junk Removal & Cleanouts", href: "/services/junk" },
  { label: "Property Managers", href: "/property-managers" },
  { label: "Moving", href: "/services/moving" },
  { label: "Delivery", href: "/services/delivery" },
  { label: "Maps Setup", href: "/services/maps" },
];

const FOOTER_COMPANY = [
  { label: "Book Junk Removal", href: "/book?service=junk" },
  { label: "Shop / Money Group", href: "https://s7globalmoneygroup.myshopify.com" },
  { label: "S7 Go Rides", href: "https://s7globalmoneygroup.myshopify.com/pages/s7-go-rides" },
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
        <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-8 md:pb-10">
          {children}
        </main>
        <footer className="border-t border-slate-800 py-10">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-5">
            <div className="grid content-start gap-2 text-sm text-slate-400">
              <p className="font-display text-base font-extrabold uppercase tracking-tight text-slate-100">
                S7 <span className="text-cyan-400">Maps</span> &amp; Moving
              </p>
              <Image
                src="/global-logo.svg"
                alt="S7 Global logo"
                width={44}
                height={44}
                className="h-11 w-11 rounded-lg"
              />
              <p>
                An S7 Global business · Sole contact: Marquez · Every request is
                reviewed by the owner during business hours and lands in one
                place.
              </p>
              <DiscordLink division="general" />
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
                Moving is labor-only — you provide the truck. Junk removal
                includes the hauling; disposal fees are confirmed before
                work starts. Map listings are set up and verified by hand;
                timelines depend on Google/Apple review.
              </p>
            </div>
          </div>
          <p className="mx-auto mt-8 max-w-6xl px-4 text-xs leading-relaxed text-slate-500">
            S7 Maps &amp; Moving (S7 Global LLC) is an independent provider —
            not affiliated with Google or Apple. Google Business Profile and
            Apple Maps listings are free from Google and Apple; our fees cover
            our setup and management work only, and you keep ownership of
            your listings.
          </p>
        </footer>
        <StickyCta />
        <SwRegister />
      </body>
    </html>
  );
}
