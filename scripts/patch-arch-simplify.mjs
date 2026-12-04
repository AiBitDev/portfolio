import fs from "node:fs";

const path = new URL("../src/mirror/page-body.html", import.meta.url);
let html = fs.readFileSync(path, "utf8");

const oldArch = `<section class="section arch clip theme_on-brand"><div class="container"><div class="benefits-intro-w"><div class="benefits-intro-s"><div class="u-48 b-mob"></div><div class="u-272 b-mob"></div><div class="s_logo"><div class="info-s_logo_l"><div class="l1 a-center adimi-arch-side"><span data-i18n="arch.algeria">Work</span></div></div><div data-scroll-reveal="ctn" class="logo_symbol ico-48"><div class="logo w-embed"><img src="/assets/images/adimi-logo-orange-c.webp" alt="Adimi Aimen" class="adimi-logo adimi-logo--orange" /></div></div><div class="info-s_logo_r"><div class="l1 a-center adimi-arch-side"><span data-i18n="arch.portfolio">Progress</span></div></div></div><div class="u-48"></div><div class="divider"><div data-scroll-reveal="line" class="line-v"></div></div><div class="u-48"></div><div class="grid"><div class="s_title"><p class="l1 a-center adimi-arch-intro"><span data-i18n="arch.intro">Newest work at the top — back to where the engineering path began</span></p></div></div><div class="u-96"></div><div class="benefits-intro-s_title">`;

const newArch = `<section class="section arch clip theme_on-brand"><div class="container"><div class="benefits-intro-w"><div class="benefits-intro-s"><div class="adimi-arch-logo-mark" aria-hidden="true"><img src="/assets/images/adimi-logo-orange-c.webp" alt="" class="adimi-logo adimi-logo--orange" /></div><div class="benefits-intro-s_title">`;

if (!html.includes(oldArch)) {
  console.error("arch block not found");
  process.exit(1);
}
html = html.replace(oldArch, newArch);
fs.writeFileSync(path, html);
console.log("arch simplified");
