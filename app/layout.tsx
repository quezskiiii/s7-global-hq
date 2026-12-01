import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import "./globals.css";
import { DiscordLink } from "@/components/discord-link";
import { Navbar } from "@/components/navbar";

export const metadata: Metadata = {
  title: "S7 Maps & Moving — Get Found. Get Moving.",
  description:
    "Google Business Profile + Apple Maps setup for local shops nationwide, plus labor-only moving help and junk removal in Metro Atlanta. An S7 Global business.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 font-sans">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t border-slate-800 py-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 text-center text-sm text-slate-400">
            <p className="font-semibold text-slate-200">S7 Maps &amp; Moving</p>
            <Image
              src="/global-logo.svg"
              alt="S7 Global logo"
              width={44}
              height={44}
              className="h-11 w-11 rounded-lg"
            />
            <p>
              An S7 Global business · Sole contact: Marquez · Support is 24/7
              through the owner dashboard — no calls, every request lands in
              one place.
            </p>
            <DiscordLink division="general" />
            <p className="text-xs text-slate-500">
              Moving is labor-only — you provide the truck. Junk removal
              includes the hauling; disposal fees are confirmed before work
              starts. Map listings are set up and verified by hand; timelines
              depend on Google/Apple review.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
