import { mkdir } from "node:fs/promises";
import sharp from "sharp";

/** Rasterize the S7 logo (public/logo.png) into PWA icon PNGs.
 * Run: node scripts/generate-icons.mjs */
const NAVY = { r: 5, g: 12, b: 29, alpha: 1 }; // Bold Modern navy-950 #050C1D
const out = new URL("../public/icons/", import.meta.url);
await mkdir(out, { recursive: true });
const logo = new URL("../public/logo.png", import.meta.url).pathname;

async function plain(size, name) {
  await sharp(logo, { density: 300 })
    .resize(size, size)
    .png()
    .toFile(new URL(name, out).pathname);
  console.log(name);
}

await plain(192, "icon-192.png");
await plain(512, "icon-512.png");
await plain(180, "apple-touch-icon.png");

// Maskable: logo inside the safe zone (~78%) on the Bold Modern navy.
const inner = await sharp(logo, { density: 300 })
  .resize(400, 400)
  .png()
  .toBuffer();
await sharp({
  create: { width: 512, height: 512, channels: 4, background: NAVY },
})
  .composite([{ input: inner, left: 56, top: 56 }])
  .png()
  .toFile(new URL("maskable-512.png", out).pathname);
console.log("maskable-512.png");
