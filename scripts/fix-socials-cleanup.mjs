import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pagePath = path.join(root, "src/mirror/page-body.html");
let html = fs.readFileSync(pagePath, "utf8");

// Replace ERA social block with LinkedIn only
const linkedInItem = `<div role="listitem" class="social-cms_list_item w-dyn-item"><a aria-label="LinkedIn" hover-social="" href="https://www.linkedin.com/in/aimen-abderrahmane-adimi/" target="_blank" rel="noopener noreferrer" class="social-btn w-inline-block"><div hover="ico" class="ico-16"><div class="ico w-embed"><svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.94 8.5H3.75V20.25H6.94V8.5ZM5.345 7.02C6.4 7.02 7.25 6.155 7.25 5.085C7.25 4.015 6.4 3.15 5.345 3.15C4.29 3.15 3.44 4.015 3.44 5.085C3.44 6.155 4.29 7.02 5.345 7.02ZM20.25 20.25H17.07V14.55C17.07 13.19 17.045 11.44 15.2 11.44C13.33 11.44 13.045 12.915 13.045 14.45V20.25H9.86V8.5H12.915V10.105H12.955C13.38 9.295 14.41 8.44 15.95 8.44C19.155 8.44 20.25 10.555 20.25 13.92V20.25Z" fill="currentColor"/></svg></div></div><div class="social-btn_label"><div class="l1">LinkedIn</div></div><div data-comma="" class="social-btn_line"><div class="line-h"></div></div></a></div>`;

html = html.replace(
  /<div class="social-cms_list w-dyn-items">[\s\S]*?<\/div><\/div><\/div><\/div><div class="form_success_desc">/,
  `<div class="social-cms_list w-dyn-items">${linkedInItem}</div></div></div></div><div class="form_success_desc">`,
);

// Hide leftover ERA floating tips / unused pins hard
if (!html.includes("adimi-hide-era-leftovers")) {
  html = html.replace(
    '<style id="adimi-hide-pins">',
    '<style id="adimi-hide-pins"><!-- adimi-hide-era-leftovers -->',
  );
  html = html.replace(
    ".pins-cms,.floating-tip{display:none!important;}",
    ".pins-cms,.floating-tip,.social-cms_list_item a[href*='era.residence'],.social-cms_list_item a[href*='facebook.com/era'],.social-cms_list_item a[href*='instagram.com/era']{display:none!important;}",
  );
}

fs.writeFileSync(pagePath, html);

// Delete leftover ERA rasters that are no longer needed for content
const imagesDir = path.join(root, "public/assets/images");
const keep = new Set([
  "preloader_arch-l.svg",
  "6a068da7ad91b057365bf974_landscape.svg", // landscape orientation cover
  "6a2311bd477167bbc41c9c03_e22485744735d6f17214f25b6157e9b5_preloader_bg.svg",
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
]);

const pageNow = fs.readFileSync(pagePath, "utf8") + fs.readFileSync(path.join(root, "index.html"), "utf8");
for (const f of fs.readdirSync(imagesDir)) {
  const full = path.join(imagesDir, f);
  if (fs.statSync(full).isDirectory()) continue;
  if (keep.has(f)) continue;
  if (pageNow.includes(f)) continue;
  if (f.startsWith("6a") || f.startsWith("era") || f.includes("gated-community") || f.includes("open-graph") || f.includes("fav_512")) {
    try {
      fs.unlinkSync(full);
      console.log("deleted", f);
    } catch (e) {
      console.warn("locked", f);
    }
  }
}

// remove tmp files from failed recompress
function rmTmps(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, f.name);
    if (f.isDirectory()) rmTmps(full);
    else if (f.name.endsWith(".tmp")) {
      try { fs.unlinkSync(full); } catch {}
    }
  }
}
rmTmps(imagesDir);
console.log("socials + cleanup done");
