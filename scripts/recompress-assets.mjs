import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const imagesDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../public/assets/images",
);

async function recompress(rel, maxWidth, quality) {
  const p = path.join(imagesDir, rel);
  if (!fs.existsSync(p)) {
    console.log("missing", rel);
    return;
  }
  const before = fs.statSync(p).size;
  const buf = await sharp(p)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toBuffer();

  // Write beside target under a new inode-friendly name, then swap
  const dir = path.dirname(p);
  const base = path.basename(p, path.extname(p));
  const next = path.join(dir, `${base}.next.webp`);
  const bak = path.join(dir, `${base}.bak.webp`);
  fs.writeFileSync(next, buf);
  try {
    if (fs.existsSync(bak)) fs.unlinkSync(bak);
    fs.renameSync(p, bak);
    fs.renameSync(next, p);
    fs.unlinkSync(bak);
  } catch (err) {
    // Fallback: keep .next as the served file name by updating isn't possible here —
    // leave .next and report lock
    console.warn(`locked ${rel}: ${err.message} (left ${path.basename(next)})`);
    return;
  }
  console.log(
    `${rel}: ${(before / 1024).toFixed(1)}KB -> ${(buf.length / 1024).toFixed(1)}KB`,
  );
}

const jobs = [
  ["timeline/miner-land.webp", 1400, 78],
  ["timeline/mechatronics-fyp.webp", 1400, 78],
  ["timeline/komsakom.webp", 1400, 78],
  ["timeline/swima.webp", 1400, 78],
  ["timeline/aibitdev.webp", 1400, 80],
  ["timeline/sbn-store.webp", 1400, 80],
  ["timeline/fiverr-godot.webp", 1400, 80],
  ["timeline/commissioned-creative.webp", 1400, 80],
  ["timeline/clinyxa.webp", 1400, 80],
  ["timeline/auto-entrepreneur.webp", 1400, 80],
  ["timeline/flutter-apps.webp", 1400, 80],
  ["timeline/web-expansion.webp", 1400, 80],
  ["timeline/godot-learning.webp", 1400, 80],
  ["hero-desk-day.webp", 1920, 78],
  ["hero-desk-night.webp", 1920, 78],
  ["adimi-logo-orange.webp", 512, 90],
  ["adimi-logo-blue.webp", 512, 90],
  ["adimi-logo-white.webp", 512, 90],
  ["og-aibitdev.webp", 1200, 80],
];

for (const [rel, w, q] of jobs) {
  await recompress(rel, w, q);
}

for (const name of [
  "adimi-logo-orange.png",
  "adimi-logo-blue.png",
  "adimi-logo-white.png",
]) {
  const p = path.join(imagesDir, name);
  if (fs.existsSync(p)) {
    try {
      fs.unlinkSync(p);
      console.log("deleted", name);
    } catch (e) {
      console.warn("could not delete", name, e.message);
    }
  }
}

// cleanup tmp leftovers
for (const dir of [imagesDir, path.join(imagesDir, "timeline")]) {
  for (const f of fs.readdirSync(dir)) {
    if (/\.(tmp|next|bak)\.webp$/i.test(f) || f.endsWith(".tmp.webp")) {
      try {
        fs.unlinkSync(path.join(dir, f));
        console.log("cleaned", f);
      } catch {}
    }
  }
}

const leftover = fs
  .readdirSync(imagesDir)
  .filter((n) => /era|gated|img_cam|terrace|6a0f8c|6a150a|6a150b|6a25da/i.test(n));
console.log("era leftovers:", leftover);
