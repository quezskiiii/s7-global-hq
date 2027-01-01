import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/legal";

const PATHS = [
  "",
  "/book",
  "/services/junk",
  "/services/moving",
  "/services/delivery",
  "/services/maps",
  "/property-managers",
  "/estate-cleanout-south-atlanta",
  "/dumpster-rental-newnan-peachtree",
  "/local-moving-peachtree-fayetteville",
  "/pricing",
  "/about",
  "/faq",
  "/terms",
  "/cancellation",
  "/waiver",
  "/privacy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "" || path === "/book" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path === "/book" ? 0.9 : 0.6,
  }));
}
