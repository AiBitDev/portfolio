import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pagePath = path.join(root, "src/mirror/page-body.html");
const indexPath = path.join(root, "index.html");
const imagesDir = path.join(root, "public/assets/images");

let html = fs.readFileSync(pagePath, "utf8");

const linkedInItem = `<div role="listitem" class="social-cms_list_item w-dyn-item"><a aria-label="LinkedIn" hover-social="" href="https://www.linkedin.com/in/aimen-abderrahmane-adimi/" target="_blank" rel="noopener noreferrer" class="social-btn w-inline-block"><div hover="ico" class="ico-16"><div class="ico w-embed"><svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.94 8.5H3.75V20.25H6.94V8.5ZM5.345 7.02C6.4 7.02 7.25 6.155 7.25 5.085C7.25 4.015 6.4 3.15 5.345 3.15C4.29 3.15 3.44 4.015 3.44 5.085C3.44 6.155 4.29 7.02 5.345 7.02ZM20.25 20.25H17.07V14.55C17.07 13.19 17.045 11.44 15.2 11.44C13.33 11.44 13.045 12.915 13.045 14.45V20.25H9.86V8.5H12.915V10.105H12.955C13.38 9.295 14.41 8.44 15.95 8.44C19.155 8.44 20.25 10.555 20.25 13.92V20.25Z" fill="currentColor"/></svg></div></div><div class="social-btn_label"><div class="l1">LinkedIn</div></div></a></div>`;

const classNeedle = 'class="social-cms_list w-dyn-items">';
const classIdx = html.lastIndexOf(classNeedle);
if (classIdx === -1) throw new Error("social list class not found");
const afterOpen = classIdx + classNeedle.length;
const marker = '</div></div></div><div class="form_success_desc">';
const listEndMarker = html.indexOf(marker, afterOpen);
if (listEndMarker === -1) throw new Error("social list end not found");

html = html.slice(0, afterOpen) + linkedInItem + html.slice(listEndMarker);

html = html.replace(
  /social-cms_list_item a\[href\*='era\.residence'\],\.social-cms_list_item a\[href\*='facebook\.com\/era'\],\.social-cms_list_item a\[href\*='instagram\.com\/era'\]\{display:none!important;\}/,
  "",
);

const logoFix = `
/* Logo centering — avoid transform-scale jump on first paint */
.header-logo {
  display:flex !important;
  align-items:center !important;
  justify-content:center !important;
}
.header-logo .logo_symbol.header {
  width: 4.8rem !important;
  height: 4.8rem !important;
  max-width: 4.8rem;
  max-height: 4.8rem;
  margin: 0 auto;
  transform: none !important;
  display:flex !important;
  align-items:center !important;
  justify-content:center !important;
  flex: 0 0 4.8rem;
  position: relative;
}
.header-logo .logo.w-embed {
  width: 100% !important;
  height: 100% !important;
  display:flex !important;
  align-items:center !important;
  justify-content:center !important;
  position: relative;
}
.header-logo .adimi-logo-stack {
  position: relative;
  display: block;
  width: 3.6rem;
  height: 3.6rem;
  margin: auto;
}
.header-logo .adimi-logo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center center;
}
.preloader .logo_symbol .logo.w-embed,
.modal .logo_symbol .logo.w-embed,
.section.arch .logo_symbol .logo.w-embed {
  width: 100% !important;
  height: 100% !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}
.preloader .logo_symbol img,
.modal .logo_symbol img,
.section.arch .logo_symbol img {
  width: 85% !important;
  height: 85% !important;
  margin: auto;
  object-fit: contain;
  object-position: center center;
}
`;

if (!html.includes("avoid transform-scale jump")) {
  html = html.replace(
    "/* Header mark: 2× inside cell + theme-reactive white/blue */",
    `${logoFix}\n/* Header mark: 2× inside cell + theme-reactive white/blue */`,
  );
}

html = html.replace(
  `.adimi-timeline__gallery figcaption {
  margin: 0.65rem 0 0;
  opacity: 0.65;
  line-height: 1.45;
  flex: 1;`,
  `.adimi-timeline__gallery figcaption {
  margin: 0.65rem 0 0;
  opacity: 0.65;
  line-height: 1.45;
  flex: 1;
  min-height: 3.2rem;`,
);

fs.writeFileSync(pagePath, html);

let index = fs.readFileSync(indexPath, "utf8");
index = index.replace(
  /(<link href="\/assets\/images\/favicon-aibitdev\.png"[^>]*>\s*)+/g,
  `<link href="/assets/images/favicon-aibitdev.png" rel="icon" type="image/png"/>\n`,
);
index = index.replace(
  /<link href="\/assets\/images\/apple-touch-icon\.png" rel="apple-touch-icon"[^>]*>/,
  `<link href="/assets/images/apple-touch-icon.png" rel="apple-touch-icon"/>`,
);
fs.writeFileSync(indexPath, index);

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
  if (buf.length < before * 0.98) {
    fs.writeFileSync(p, buf);
    console.log(
      `compressed ${rel}: ${(before / 1024).toFixed(1)}KB -> ${(buf.length / 1024).toFixed(1)}KB`,
    );
  } else {
    console.log(`kept ${rel}: ${(before / 1024).toFixed(1)}KB`);
  }
}

await recompress("timeline/miner-land.webp", 1400, 78);
await recompress("timeline/mechatronics-fyp.webp", 1400, 78);
await recompress("timeline/komsakom.webp", 1400, 78);
await recompress("timeline/swima.webp", 1400, 78);
await recompress("timeline/aibitdev.webp", 1400, 80);
await recompress("timeline/sbn-store.webp", 1400, 80);
await recompress("timeline/fiverr-godot.webp", 1400, 80);
await recompress("timeline/commissioned-creative.webp", 1400, 80);
await recompress("timeline/clinyxa.webp", 1400, 80);
await recompress("hero-desk-day.webp", 1920, 78);
await recompress("hero-desk-night.webp", 1920, 78);
await recompress("adimi-logo-orange.webp", 512, 90);
await recompress("adimi-logo-blue.webp", 512, 90);
await recompress("adimi-logo-white.webp", 512, 90);

for (const name of [
  "adimi-logo-orange.png",
  "adimi-logo-blue.png",
  "adimi-logo-white.png",
]) {
  const p = path.join(imagesDir, name);
  if (fs.existsSync(p)) {
    fs.unlinkSync(p);
    console.log("deleted", name);
  }
}

console.log("FB left", html.includes("facebook.com"));
console.log("IG left", html.includes("instagram.com"));
console.log("ERA linkedin left", html.includes("eraresidence"));
console.log("personal linkedin", html.includes("aimen-abderrahmane-adimi"));
console.log("Explore AIBITDEV", html.includes("Explore AIBITDEV"));
