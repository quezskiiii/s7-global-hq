"use client";

import { useEffect } from "react";

/** Registers the static-assets-only service worker (public/sw.js). */
export function SwRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Installability still works via the manifest without the SW.
      });
    }
  }, []);
  return null;
}
