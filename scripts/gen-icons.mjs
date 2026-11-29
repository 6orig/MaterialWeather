// Generates PWA icon PNGs from public/icon.svg using sharp.
import sharp from "sharp";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const outDir = resolve(root, "public/icons");
mkdirSync(outDir, { recursive: true });

const svg = readFileSync(resolve(root, "public/icon.svg"));

// Full-bleed gradient used as the maskable backdrop (fills transparent corners).
const maskableBg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5ec8ff"/>
      <stop offset="1" stop-color="#a78bfa"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
</svg>`);

const base = await sharp(svg).resize(512, 512).png().toBuffer();

const icon512 = base;
const icon192 = await sharp(base).resize(192, 192).png().toBuffer();
const apple180 = await sharp(base).resize(180, 180).png().toBuffer();
const maskable512 = await sharp(maskableBg)
  .composite([{ input: base }])
  .png()
  .toBuffer();

const favicon32 = await sharp(base).resize(32, 32).png().toBuffer();

writeFileSync(resolve(outDir, "icon-192.png"), icon192);
writeFileSync(resolve(outDir, "icon-512.png"), icon512);
writeFileSync(resolve(outDir, "icon-maskable-512.png"), maskable512);
writeFileSync(resolve(outDir, "apple-touch-icon-180.png"), apple180);
writeFileSync(resolve(outDir, "favicon-32.png"), favicon32);

console.log("icons generated:", ["icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon-180.png", "favicon-32.png"].join(", "));
