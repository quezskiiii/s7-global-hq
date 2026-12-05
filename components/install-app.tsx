"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Download, Share, Smartphone, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Mode = "hidden" | "android" | "ios" | "generic" | "installed";

const DISMISS_KEY = "s7-install-dismissed";

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone ===
      true
  );
}

/**
 * Platform-honest install card (PWA pass, 2026-12-04):
 * - Android/Chrome: real one-tap install via beforeinstallprompt.
 * - iPhone/Safari: no fake button — the real Share → Add to Home
 *   Screen steps, because iOS allows no other route.
 * - Already installed (standalone): never shown as a prompt.
 * variant "card" is dismissible and remembers the dismissal;
 * variant "page" always renders (the permanent /get-app home).
 */
export function InstallApp({
  variant = "card",
}: {
  variant?: "card" | "page";
}) {
  const [mode, setMode] = useState<Mode>("hidden");
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );

  useEffect(() => {
    if (isStandalone()) {
      setMode("installed");
      return;
    }
    if (variant === "card" && localStorage.getItem(DISMISS_KEY) === "1") {
      return;
    }
    const ua = window.navigator.userAgent;
    if (/iphone|ipad|ipod/i.test(ua)) {
      setMode("ios");
      return;
    }
    setMode("generic");
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setMode("android");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, [variant]);

  if (mode === "hidden") return null;
  if (mode === "installed" && variant === "card") return null;

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setMode("hidden");
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") {
      setMode("installed");
    }
    setDeferred(null);
  }

  return (
    <section
      className="relative grid gap-3 rounded-2xl border border-cyan-500/30 bg-navy-900 p-5 sm:p-6"
      aria-label="Get the S7 app"
    >
      {variant === "card" && mode !== "installed" && (
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss install prompt"
          className="absolute right-3 top-3 rounded-md p-1.5 text-slate-400 hover:bg-navy-800 hover:text-slate-200"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      )}
      <div className="flex items-center gap-3">
        <Image
          src="/icons/icon-192.png"
          alt="S7 Maps & Moving app icon"
          width={48}
          height={48}
          className="h-12 w-12 rounded-xl"
        />
        <div>
          <h2 className="font-display text-lg font-extrabold uppercase tracking-tight text-slate-50">
            Put S7 on your home screen
          </h2>
          <p className="text-sm text-slate-400">
            Full-screen, no browser bar — your requests one tap away.
          </p>
        </div>
      </div>

      {mode === "installed" && (
        <p className="flex items-center gap-2 text-sm font-semibold text-cyan-300">
          <CheckCircle2 className="h-5 w-5" aria-hidden />
          S7 is installed — open it from your home screen anytime.
        </p>
      )}

      {mode === "android" && (
        <Button size="lg" onClick={install} className="w-fit uppercase">
          <Download className="h-5 w-5" aria-hidden /> Install the S7 App
        </Button>
      )}

      {mode === "ios" && (
        <ol className="grid gap-2 text-sm text-slate-300">
          <li className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500 text-xs font-extrabold text-slate-950">
              1
            </span>
            Tap the <Share className="h-4 w-4 text-cyan-300" aria-hidden />
            <strong className="text-slate-100">Share</strong> button in Safari
          </li>
          <li className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500 text-xs font-extrabold text-slate-950">
              2
            </span>
            Scroll down and tap <strong className="text-slate-100">Add to Home Screen</strong>
          </li>
          <li className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500 text-xs font-extrabold text-slate-950">
              3
            </span>
            Tap <strong className="text-slate-100">Add</strong> — S7 opens like
            a real app from then on
          </li>
        </ol>
      )}

      {mode === "generic" && (
        <p className="flex items-start gap-2 text-sm text-slate-300">
          <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden />
          On your phone: open this site in Chrome (Android) for a one-tap
          install, or in Safari (iPhone) and use Share → Add to Home Screen.
        </p>
      )}
    </section>
  );
}
