/* S7 Maps & Moving service worker — static assets ONLY.
 * Pages, API calls, account/dashboard/receipt data, and anything
 * cross-origin (Stripe, etc.) are NEVER intercepted or cached:
 * bookings, payments, and auth always hit the network live. */
const CACHE = "s7-static-v1";
const STATIC_PREFIXES = ["/_next/static/", "/images/", "/icons/"];
const STATIC_FILES = ["/logo.png", "/global-logo.png", "/manifest.webmanifest"];

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const isStatic =
    STATIC_PREFIXES.some((p) => url.pathname.startsWith(p)) ||
    STATIC_FILES.includes(url.pathname);
  if (!isStatic) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(request);
      if (hit) return hit;
      const res = await fetch(request);
      if (res.ok) cache.put(request, res.clone());
      return res;
    })(),
  );
});
