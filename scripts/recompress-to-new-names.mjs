import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const imagesDir = path.join(root, "public/assets/images");
const pagePath = path.join(root, "src/mirror/page-body.html");
const indexPath = path.join(root, "index.html");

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

let page = fs.readFileSync(pagePath, "utf8");
let index = fs.readFileSync(indexPath, "utf8");
const renames = [];

for (const [rel, maxWidth, quality] of jobs) {
  const src = path.join(imagesDir, rel);
  if (!fs.existsSync(src)) {
    console.log("missing", rel);
    continue;
  }
  const dir = path.dirname(rel);
  const base = path.basename(rel, ".webp");
  const outRel = path.posix.join(dir.replace(/\\/g, "/"), `${base}-opt.webp`);
  const out = path.join(imagesDir, outRel);
  const before = fs.statSync(src).size;
  const buf = await sharp(src)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toBuffer();
  fs.writeFileSync(out, buf);
  console.log(
    `${rel} -> ${outRel}: ${(before / 1024).toFixed(1)}KB -> ${(buf.length / 1024).toFixed(1)}KB`,
  );
  const from = `/assets/images/${rel.replace(/\\/g, "/")}`;
  const to = `/assets/images/${outRel}`;
  page = page.split(from).join(to);
  index = index.split(from).join(to);
  renames.push({ from: rel, to: outRel, oldPath: src });
}

fs.writeFileSync(pagePath, page);
fs.writeFileSync(indexPath, index);

// Try deleting locked originals (best-effort)
for (const { oldPath, from } of renames) {
  try {
    fs.unlinkSync(oldPath);
    console.log("deleted original", from);
  } catch {
    console.warn("still locked (safe to delete later):", from);
  }
}

console.log("done, renames:", renames.length);
