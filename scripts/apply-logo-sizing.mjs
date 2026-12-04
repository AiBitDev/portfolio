import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const pagePath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/mirror/page-body.html",
);

let html = fs.readFileSync(pagePath, "utf8");

const dualHeaderLogo = `<span class="adimi-logo-stack"><img src="/assets/images/adimi-logo-white.webp" alt="Adimi Aimen" class="adimi-logo adimi-logo--white" /><img src="/assets/images/adimi-logo-blue.webp" alt="" class="adimi-logo adimi-logo--blue" aria-hidden="true" /></span>`;

const orangeArchLogo = `<img src="/assets/images/adimi-logo-orange.webp" alt="Adimi Aimen" class="adimi-logo adimi-logo--orange" />`;

// Replace first header logo mark (inside .header-logo .logo_symbol.header)
html = html.replace(
  /(<a aria-label="Back to top" data-theme="" href="#hero" class="header-logo w-inline-block"><div data-modal-close="menu" aria-label="logo envy maison" class="logo_symbol header"><div class="logo w-embed">)([\s\S]*?)(<\/div><\/div><div class="header-logo_bg b-desk)/,
  `$1${dualHeaderLogo}$3`,
);

// Arch intro logo (benefits-intro) — keep structure, swap to orange
html = html.replace(
  /(<section class="section arch clip theme_on-brand">[\s\S]*?<div data-scroll-reveal="ctn" class="logo_symbol ico-48"><div class="logo w-embed">)([\s\S]*?)(<\/div><\/div><div class="info-s_logo_r">)/,
  `$1${orangeArchLogo}$3`,
);

const brandCss = `<style id="adimi-brand-css">
:root{
  --_global-colors---brand-500--velvet-plum:#070d18 !important;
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
.logo img,
.logo_symbol img,
.adimi-logo {
  display:block;
  width:100%;
  height:100%;
  object-fit:contain;
}

/* Header mark: 2× + theme-reactive white/blue */
.header-logo .logo_symbol.header {
  width: 6rem !important;
  height: 6rem !important;
}
.header-logo .adimi-logo-stack {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
}
.header-logo .adimi-logo {
  position: absolute;
  inset: 0;
  transition: opacity 0.45s ease;
}
.header-logo .adimi-logo--white { opacity: 1; }
.header-logo .adimi-logo--blue { opacity: 0; }
.header-logo.theme_on-light .adimi-logo--white { opacity: 0; }
.header-logo.theme_on-light .adimi-logo--blue { opacity: 1; }

/* Arch / timeline intro mark: 3× + original orange */
.section.arch .benefits-intro-s .logo_symbol.ico-48 {
  width: 9rem !important;
  height: 9rem !important;
}
.section.arch .adimi-logo--orange {
  width: 100%;
  height: 100%;
}
</style>`;

if (html.includes('id="adimi-brand-css"')) {
  html = html.replace(
    /<style id="adimi-brand-css">[\s\S]*?<\/style>/,
    brandCss,
  );
} else {
  html = html.replace(
    '<div data-barba="wrapper" class="transition-wrapper">',
    `<div data-barba="wrapper" class="transition-wrapper">${brandCss}`,
  );
}

fs.writeFileSync(pagePath, html);
console.log("logo sizing/theme applied");
console.log("header dual:", html.includes("adimi-logo--blue"));
console.log("arch orange:", html.includes("adimi-logo--orange"));
