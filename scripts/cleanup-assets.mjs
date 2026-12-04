import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const imagesDir = path.join(root, "public/assets/images");
const page = fs.readFileSync(path.join(root, "src/mirror/page-body.html"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const all = page + index;

const require = createRequire(
  "c:/Users/AiBitDev/PersonalProjects/Projects/aibitdevProjects/websites/scripts/package.json",
);
const sharp = require("sharp");

const referenced = new Set(
  [...all.matchAll(/\/assets\/images\/[A-Za-z0-9_./-]+/g)].map((m) =>
    m[0].replace("/assets/images/", "").replace(/^\//, ""),
  ),
);

// Always keep these even if only linked from CSS/preloader patches
[
  "preloader_arch-l.svg",
  "favicon-aibitdev.png",
  "apple-touch-icon.png",
  "og-aibitdev.webp",
  "adimi-logo-white.webp",
  "adimi-logo-blue.webp",
  "adimi-logo-orange.webp",
  "adimi-logo-white.png",
  "adimi-logo-blue.png",
  "adimi-logo-orange.png",
  "hero-desk-day.webp",
  "hero-desk-night.webp",
].forEach((f) => referenced.add(f));

// Keep entire timeline folder contents that exist
const timelineDir = path.join(imagesDir, "timeline");
for (const f of fs.readdirSync(timelineDir)) {
  referenced.add(`timeline/${f}`);
}

console.log("referenced count", referenced.size);

const deleted = [];
function walk(dir, rel = "") {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const key = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      walk(full, key);
      // remove empty dirs later
      continue;
    }
    if (!referenced.has(key) && !referenced.has(entry.name)) {
      // keep landscape cover if still in HTML
      if (all.includes(entry.name) || all.includes(key)) continue;
      fs.unlinkSync(full);
      deleted.push(key);
    }
  }
}
walk(imagesDir);

// Also remove duplicate hero folder if unused
const heroDir = path.join(root, "public/hero");
if (fs.existsSync(heroDir)) {
  fs.rmSync(heroDir, { recursive: true, force: true });
  deleted.push("public/hero/*");
}

console.log("deleted", deleted.length);
deleted.slice(0, 40).forEach((d) => console.log(" -", d));

// Recompress remaining webp/png (skip svg)
async function recompress(file) {
  const ext = path.extname(file).toLowerCase();
  if (ext !== ".webp" && ext !== ".png") return;
  const tmp = file + ".tmp";
  try {
    if (ext === ".webp") {
      await sharp(file)
        .resize({ width: 1800, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(tmp);
    } else if (path.basename(file).startsWith("favicon") || path.basename(file).includes("apple")) {
      return;
    } else if (path.basename(file).startsWith("adimi-logo")) {
      await sharp(file).png({ compressionLevel: 9 }).toFile(tmp);
    } else {
      await sharp(file)
        .resize({ width: 1800, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(tmp.replace(/\.png\.tmp$/, ".webp.tmp"));
      // leave pngs that are logos
      return;
    }
    fs.renameSync(tmp, file);
  } catch (e) {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    console.warn("skip", file, e.message);
  }
}

async function walkCompress(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walkCompress(full);
    else await recompress(full);
  }
}

await walkCompress(imagesDir);
console.log("recompress done");

// Verify CTA / Contact
console.log("has Contact aria:", /aria-label="Contact"/.test(page));
console.log(
  "Explore AIBITDEV links:",
  (page.match(/Explore AIBITDEV/g) || []).length,
);
console.log(
  "aibitdev.com refs:",
  (page.match(/aibitdev\.com/g) || []).length,
);
console.log("clinyxa.com refs:", (page.match(/clinyxa\.com/g) || []).length);
