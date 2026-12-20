import type { MetadataRoute } from "next";

/**
 * PWA manifest (Bold Modern PWA pass, 2026-12-04). Served by Next at
 * /manifest.webmanifest. start_url is the member view: signed-in
 * members land on their requests; signed-out visitors get the normal
 * sign-in flow from that page.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "S7 Maps & Moving",
    short_name: "S7 Maps",
    description:
      "Book junk removal and cleanout crews in Metro Atlanta, plus moving, delivery, and Google/Apple Maps setup nationwide.",
    start_url: "/account",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0A1219",
    theme_color: "#0A1219",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
