/**
 * One-shot reliability cleanup for page-body.html.
 * Preserves Slater/Webflow structure & animations; strips ERA leftovers
 * and wires missing i18n / a11y labels.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const target = path.resolve(__dirname, "../src/mirror/page-body.html");

let html = fs.readFileSync(target, "utf8");
const before = html.length;

function stripBlock(source, startMarker, endMarkerAfter) {
  const start = source.indexOf(startMarker);
  if (start < 0) return { html: source, removed: false };
  const endSearch = source.indexOf(endMarkerAfter, start);
  if (endSearch < 0) return { html: source, removed: false };
  // Keep the end marker in place — only remove up to it
  return {
    html: source.slice(0, start) + source.slice(endSearch),
    removed: true,
  };
}

// 1) Remove hero pins-cms (ERA map pins)
{
  const startMarker = '<div class="pins-cms b-desk w-dyn-list">';
  const endMarker = '<div data-tab-content="day"';
  const r = stripBlock(html, startMarker, endMarker);
  if (!r.removed) console.warn("pins-cms block not found");
  else console.log("removed pins-cms");
  html = r.html;
}

// 2) Remove first floating-tips CMS block (Era residence copy)
{
  const startMarker = '<div class="floating-tips w-dyn-list"><div role="list"';
  const endMarker =
    '<div class="floating-tips w-dyn-list"><div class="cms_empty-none w-dyn-empty"></div></div>';
  const r = stripBlock(html, startMarker, endMarker);
  if (!r.removed) console.warn("floating-tips content block not found");
  else console.log("removed floating-tips content");
  html = r.html;
}

// 3) Remove empty leftover floating-tips + show modal shells (optional keep empty for Slater no-op)
// Keep empty shells — Slater initFloatingTips/initModalTip no-op safely.

// 4) Remove "Select an Apartment" menu link
{
  const re =
    /<a data-part="ctn" aria-label="Select an Apartment"[\s\S]*?<\/a>/;
  if (re.test(html)) {
    html = html.replace(re, "");
    console.log("removed Select an Apartment link");
  } else {
    console.warn("Select an Apartment link not found");
  }
}

// 5) Fix logo aria-label
html = html.replace(
  'aria-label="logo envy maison"',
  'aria-label="Adimi Aimen"',
);
console.log("fixed logo aria-label");

// 6) Fix y<style> typo
if (html.includes("y<style>")) {
  html = html.replace("y<style>", "<style>");
  console.log("fixed y<style> typo");
} else {
  console.warn("y<style> typo not found (may already be fixed)");
}

// 7) Wire missing timeline i18n
html = html.replace(
  /<p class="p1">Hobby creative work began attracting commissions and client relationships — including an engagement with an NFT project founder that did not have funding to continue\. The important shift: learning to work with clients\.<\/p>/,
  '<p class="p1"><span data-i18n="tl.comm.body">Hobby creative work began attracting commissions and client relationships — including an engagement with an NFT project founder that did not have funding to continue. The important shift: learning to deliver for someone else.</span></p>',
);

html = html.replace(
  /<h3 class="h2">University &amp; independent learning<\/h3>/,
  '<h3 class="h2"><span data-i18n="tl.spark.title">University &amp; independent learning</span></h3>',
);

// 8) Mobile menu i18n
html = html.replace(
  '<div data-part="a" class="a1 a-center">The</div>',
  '<div data-part="a" class="a1 a-center"><span data-i18n="menu.the">The</span></div>',
);
html = html.replace(
  '<div data-part="h" class="h1 a-center">Menu</div>',
  '<div data-part="h" class="h1 a-center"><span data-i18n="menu.title">Menu</span></div>',
);

// Home link labels (both hover clones)
html = html.replace(
  /(<a data-part="ctn" aria-label="Home"[\s\S]*?<div hover="text" class="h6")>Home(<\/div><\/div><div class="link_label_text is-2"><div hover="text" class="h6")>Home(<\/div>)/,
  '$1 data-i18n="menu.home">Home$2 data-i18n="menu.home">Home$3',
);

// Get in touch in menu (without data-i18n yet)
html = html.replace(
  /(<a data-part="ctn" aria-label="Get in touch"[\s\S]*?data-modal-cta-btn="book-a-call"[\s\S]*?<div hover="text" class="h6")>Get in touch(<\/div><\/div><div class="link_label_text is-2"><div hover="text" class="h6")>Get in touch(<\/div>)/,
  '$1 data-i18n="nav.contact">Get in touch$2 data-i18n="nav.contact">Get in touch$3',
);

// Contact modal close aria
html = html.replace(
  /(<button type="button" class="adimi-contact-modal__backdrop" data-modal-close) aria-label="Close"/,
  '$1 aria-label="Close" data-i18n-aria="contact.close"',
);
html = html.replace(
  /(<button type="button" class="adimi-contact-modal__close" data-modal-close) aria-label="Close"/,
  '$1 aria-label="Close" data-i18n-aria="contact.close"',
);

// 9) Arabic: keep LTR shell, isolate i18n text for punctuation
{
  const oldAr = `/* Never flip to RTL for Arabic */
html[lang="ar"],
html[data-adimi-lang="ar"],
html[data-adimi-lang="ar"] body {
  direction: ltr !important;
  unicode-bidi: isolate;
}`;
  const newAr = `/* Keep Slater/Webflow shell LTR — full RTL breaks motion/layout.
   Isolate Arabic copy so punctuation/numbers render correctly. */
html[lang="ar"],
html[data-adimi-lang="ar"],
html[data-adimi-lang="ar"] body {
  direction: ltr !important;
}
html[data-adimi-lang="ar"] [data-i18n],
html[data-adimi-lang="ar"] .adimi-timeline__card .p1,
html[data-adimi-lang="ar"] .adimi-timeline__kicker,
html[data-adimi-lang="ar"] .adimi-footer__copy,
html[data-adimi-lang="ar"] .adimi-contact-card__intro {
  unicode-bidi: plaintext;
}`;
  if (html.includes(oldAr)) {
    html = html.replace(oldAr, newAr);
    console.log("updated Arabic LTR/isolate CSS");
  } else {
    console.warn("Arabic CSS block not matched exactly — appending isolate rules");
    html = html.replace(
      "</style><style id=\"adimi-hide-pins\">",
      `${newAr}\n</style><style id="adimi-hide-pins">`,
    );
  }
}

// 10) Expanded prefers-reduced-motion (our layers only — Slater still owns core feel)
{
  const oldRm = `@media (prefers-reduced-motion: reduce) {
  .s-down_arrow {
    animation: none !important;
  }
}`;
  const newRm = `@media (prefers-reduced-motion: reduce) {
  .s-down_arrow {
    animation: none !important;
  }
  html[data-adimi-reduce-motion="1"] .adimi-timeline__item,
  html[data-adimi-reduce-motion="1"] .adimi-timeline__rail-progress {
    opacity: 1 !important;
    transform: none !important;
  }
}`;
  if (html.includes(oldRm)) {
    html = html.replace(oldRm, newRm);
    console.log("expanded prefers-reduced-motion");
  }
}

fs.writeFileSync(target, html, "utf8");
console.log(
  `done: ${before} → ${html.length} bytes (${before - html.length} removed)`,
);
