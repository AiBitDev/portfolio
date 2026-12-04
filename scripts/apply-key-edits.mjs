import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const pagePath = path.join(root, "src/mirror/page-body.html");
const indexPath = path.join(root, "index.html");
const imagesDir = path.join(root, "public/assets/images");

const require = createRequire(
  "c:/Users/AiBitDev/PersonalProjects/Projects/aibitdevProjects/websites/scripts/package.json",
);
const sharp = require("sharp");

let html = fs.readFileSync(pagePath, "utf8");
let index = fs.readFileSync(indexPath, "utf8");

// --- 1/2 Project URLs on timeline titles ---
html = html.replace(
  /(<h3 class="h2">AIBITDEV<\/h3>)/,
  `<h3 class="h2"><a class="adimi-ext-link" href="https://www.aibitdev.com/" target="_blank" rel="noopener noreferrer">AIBITDEV</a></h3>`,
);
html = html.replace(
  /(<h3 class="h2">Clinyxa<\/h3>)/,
  `<h3 class="h2"><a class="adimi-ext-link" href="https://www.clinyxa.com/" target="_blank" rel="noopener noreferrer">Clinyxa</a></h3>`,
);

// LinkedIn in Get in touch modal social area if present — add near contact form copy
if (!html.includes("linkedin.com/in/aimen-abderrahmane-adimi")) {
  html = html.replace(
    "Leave your details and we will get back to you within 24 hours.",
    `Leave your details and I will get back to you within 24 hours. Or reach me on <a href="https://www.linkedin.com/in/aimen-abderrahmane-adimi/" target="_blank" rel="noopener noreferrer">LinkedIn</a>.`,
  );
}

// --- 5 Remove Contact nav button (desktop) ---
html = html.replace(
  /<div class="u-4"><\/div><a hover-nav-item-l2="" aria-label="Contact" href="#" class="nav-item w-inline-block">[\s\S]*?<\/a>(?=<\/div><\/div><div data-theme="" class="s-bar-w">)/,
  "",
);

// Also remove Contact from mobile menu if present as a standalone link text block
html = html.replace(
  /<a[^>]*aria-label="Contact"[^>]*>[\s\S]*?<\/a>/g,
  (m) => (m.includes("Contact") && !m.includes("Get in touch") ? "" : m),
);

// --- 6 Explore AIBITDEV CTA ---
html = html.replaceAll("Explore the journey", "Explore AIBITDEV");
html = html.replaceAll(
  'aria-label="Explore AIBITDEV" href="#"',
  'aria-label="Explore AIBITDEV" href="https://www.aibitdev.com/" target="_blank" rel="noopener noreferrer"',
);
// btn-circle overlay link
html = html.replace(
  /(<a aria-label="Explore AIBITDEV" href=")[^"]*(" class="btn-circle_link[^"]*">)/,
  `$1https://www.aibitdev.com/" target="_blank" rel="noopener noreferrer$2`,
);
// Fix if broken attribute injection
html = html.replace(
  'rel="noopener noreferrer class="btn-circle_link',
  'rel="noopener noreferrer" class="btn-circle_link',
);

// Selected Projects nav → Journey anchor
html = html.replace(
  'aria-label="Selected Projects" href="#"',
  'aria-label="Journey" href="#journey"',
);
html = html.replaceAll("Selected <br/>Projects", "The <br/>Journey");

// --- Brand CSS refresh: logo centering, CTA orange hover, equal gallery cards ---
const brandCss = `<style id="adimi-brand-css">
:root{
  --_global-colors---brand-500--velvet-plum:#070d18 !important;
  --adimi-orange:#f47321;
}
.theme_on-dark,
.theme_on-color,
.master-preloader,
.preloader,
.body{
  --_colors---other--bg:#070d18;
}
html, body.body {
  background-color:#070d18 !important;
}
.logo,
.logo.w-embed,
.logo_symbol {
  display:flex !important;
  align-items:center;
  justify-content:center;
}
.logo img,
.logo_symbol img,
.adimi-logo {
  display:block;
  width:100%;
  height:100%;
  object-fit:contain;
  object-position:center center;
}

/* Header mark: 2× inside cell + theme-reactive white/blue */
.header-logo {
  display:flex !important;
  align-items:center !important;
  justify-content:center !important;
}
.header-logo .logo_symbol.header {
  width: 70% !important;
  height: 70% !important;
  max-width: 4.8rem;
  max-height: 4.8rem;
  transform: scale(1.35);
  transform-origin: center center;
  display:flex !important;
  align-items:center;
  justify-content:center;
  flex:none;
}
.header-logo .logo.w-embed {
  width:100%;
  height:100%;
  position:relative;
}
.header-logo .adimi-logo-stack {
  position: relative;
  display:block;
  width: 100%;
  height: 100%;
  aspect-ratio: 1;
}
.header-logo .adimi-logo {
  position: absolute;
  inset: 0;
  width:100%;
  height:100%;
  margin:auto;
  transition: opacity 0.45s ease;
}
.header-logo .adimi-logo--white { opacity: 1; }
.header-logo .adimi-logo--blue { opacity: 0; }
.header-logo.theme_on-light .adimi-logo--white { opacity: 0; }
.header-logo.theme_on-light .adimi-logo--blue { opacity: 1; }

/* Modal / preloader logos centered */
.preloader .logo_symbol,
.modal .logo_symbol {
  display:flex !important;
  align-items:center;
  justify-content:center;
}
.preloader .logo.w-embed,
.modal .logo.w-embed {
  width:100%;
  height:100%;
  display:flex !important;
  align-items:center;
  justify-content:center;
}

/* Arch / timeline intro mark: 3× + original orange */
.section.arch .benefits-intro-s .logo_symbol.ico-48 {
  width: 9rem !important;
  height: 9rem !important;
  display:flex !important;
  align-items:center;
  justify-content:center;
}
.section.arch .adimi-logo--orange {
  width: 100%;
  height: 100%;
}

/* Explore AIBITDEV circle — orange on hover */
.btn-circle:hover,
.btn-circle:focus-within,
[hover-btn-circle]:hover {
  color: var(--adimi-orange) !important;
}
.btn-circle:hover .btn-circle_label,
.btn-circle:hover .l1,
.btn-circle:focus-within .l1 {
  color: var(--adimi-orange) !important;
}
.btn-circle:hover [data-arc],
.btn-circle:focus-within [data-arc] {
  stroke: var(--adimi-orange) !important;
}

.adimi-ext-link {
  color: inherit;
  text-decoration: none;
  transition: color 0.3s ease;
}
.adimi-ext-link:hover {
  color: var(--adimi-orange);
}

/* Career timeline */
.adimi-timeline {
  position: relative;
  max-width: 72rem;
  margin: 0 auto;
  padding: 4rem 0 8rem;
}
.adimi-timeline__rail {
  position: absolute;
  left: 1.1rem;
  top: 4rem;
  bottom: 8rem;
  width: 1px;
}
@media (min-width: 992px) {
  .adimi-timeline__rail { left: 7.25rem; }
}
.adimi-timeline__rail-track {
  position: absolute;
  inset: 0;
  background: color-mix(in srgb, currentColor 18%, transparent);
}
.adimi-timeline__rail-progress {
  position: absolute;
  inset: 0 auto 0 0;
  width: 100%;
  background: currentColor;
  transform-origin: top center;
  transform: scaleY(0);
}
.adimi-timeline__item {
  position: relative;
  display: grid;
  gap: 1.25rem;
  padding: 0 0 4.5rem 2.75rem;
}
@media (min-width: 992px) {
  .adimi-timeline__item {
    grid-template-columns: 6.5rem minmax(0, 1fr);
    gap: 2rem;
    padding-left: 0;
  }
}
.adimi-timeline__item::before {
  content: "";
  position: absolute;
  left: 0.85rem;
  top: 0.55rem;
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 999px;
  background: currentColor;
  box-shadow: 0 0 0 0.35rem color-mix(in srgb, currentColor 12%, transparent);
}
@media (min-width: 992px) {
  .adimi-timeline__item::before { left: 7rem; }
}
.adimi-timeline__meta {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding-top: 0.2rem;
}
.adimi-timeline__meta .l1:last-child {
  opacity: 0.45;
  letter-spacing: 0.18em;
}
.adimi-timeline__kicker {
  margin: 0 0 0.65rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  opacity: 0.55;
}
.adimi-timeline__card .h2 {
  margin: 0 0 0.9rem;
}
.adimi-timeline__card .p1 {
  margin: 0 0 1.4rem;
  max-width: 42rem;
}
.adimi-timeline__media,
.adimi-timeline__gallery figure {
  overflow: hidden;
  border-radius: 1rem;
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.adimi-timeline__media .img {
  width: 100%;
  height: auto;
  display: block;
  object-fit: cover;
}
.adimi-timeline__gallery {
  display: grid;
  gap: 1rem;
  align-items: stretch;
}
@media (min-width: 900px) {
  .adimi-timeline__gallery {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
.adimi-timeline__gallery figure {
  display: flex;
  flex-direction: column;
  height: 100%;
  margin: 0;
}
.adimi-timeline__gallery .img {
  width: 100%;
  aspect-ratio: 4 / 3;
  height: auto;
  object-fit: cover;
  display: block;
  flex: none;
}
.adimi-timeline__gallery figcaption {
  margin: 0.65rem 0 0;
  opacity: 0.65;
  line-height: 1.45;
  flex: 1;
}
.adimi-timeline__item.is-flagship .adimi-timeline__card {
  padding: 1.25rem 1.35rem 1.5rem;
  border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
  border-radius: 1.25rem;
  background: color-mix(in srgb, #fff 55%, transparent);
}
</style>`;

html = html.replace(/<style id="adimi-brand-css">[\s\S]*?<\/style>/, brandCss);

fs.writeFileSync(pagePath, html);
console.log("page-body updated");

// --- 4 Favicon from AIBITDEV logo ---
const favSrc = path.join(imagesDir, "adimi-logo-orange.png");
const favPng = path.join(imagesDir, "favicon-aibitdev.png");
const favSvg = path.join(root, "public/favicon.svg");
await sharp(favSrc).resize(64, 64).png().toFile(favPng);
await sharp(favSrc).resize(180, 180).png().toFile(path.join(imagesDir, "apple-touch-icon.png"));
await sharp(favSrc).resize(512, 512).webp({ quality: 90 }).toFile(path.join(imagesDir, "og-aibitdev.webp"));

// simple SVG favicon referencing isn't needed — use png
index = index
  .replaceAll(
    "/assets/images/6a068e912ba75edec03d31d4_fav_512x512.webp",
    "/assets/images/favicon-aibitdev.png",
  )
  .replaceAll(
    "/assets/images/6a39f0aba46d0d055c0476ff_open-graph.webp",
    "/assets/images/og-aibitdev.webp",
  )
  .replace(
    'rel="icon" type="image/png"',
    'rel="icon" type="image/png"',
  );

if (!index.includes("apple-touch-icon.png")) {
  index = index.replace(
    'rel="apple-touch-icon"/>',
    'rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png"/>',
  );
}
// Fix apple touch to our file
index = index.replace(
  /href="\/assets\/images\/favicon-aibitdev\.png" rel="apple-touch-icon"/g,
  'href="/assets/images/apple-touch-icon.png" rel="apple-touch-icon"',
);

fs.writeFileSync(indexPath, index);
console.log("index favicon/og updated");

// Write a tiny SVG favicon too for browsers that prefer it
const orangeLogo = await sharp(favSrc).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
// skip complex svg path — png favicon is enough

console.log("done content edits");
