import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const pagePath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/mirror/page-body.html",
);
let html = fs.readFileSync(pagePath, "utf8");

const extraCss = `
/* Hide preloader copy (keep logo + progress motion) */
.preloader_title-l,
.preloader_title-r,
.preloader_logo,
.preloader_b .s_title > p,
.preloader_a {
  visibility: hidden !important;
  opacity: 0 !important;
}

/* Never flip to RTL for Arabic */
html[lang="ar"],
html[data-adimi-lang="ar"],
html[data-adimi-lang="ar"] body {
  direction: ltr !important;
  unicode-bidi: isolate;
}

/* Language switcher — bottom right, always white */
.adimi-lang {
  position: fixed;
  right: 1.25rem;
  bottom: 1.25rem;
  z-index: 90;
  display: flex;
  gap: 0.35rem;
  padding: 0.4rem;
  border: 1px solid color-mix(in srgb, #fff 28%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, #000 28%, transparent);
  backdrop-filter: blur(8px);
}
.adimi-lang button {
  appearance: none;
  border: 0;
  background: transparent;
  color: #fff !important;
  cursor: pointer;
  font: inherit;
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 0.45rem 0.65rem;
  border-radius: 999px;
  line-height: 1;
}
.adimi-lang button.is-active,
.adimi-lang button:hover {
  background: color-mix(in srgb, #fff 16%, transparent);
}
.adimi-contact-list {
  display: grid;
  gap: 1.1rem;
  max-width: 32rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.adimi-contact-list a {
  color: inherit;
  text-decoration: none;
  display: grid;
  gap: 0.25rem;
  transition: color .25s ease;
}
.adimi-contact-list a:hover { color: var(--adimi-orange); }
.adimi-contact-list .adimi-contact-label {
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-size: 0.68rem;
  opacity: 0.55;
}
.adimi-contact-list .adimi-contact-value {
  font-size: 1.05rem;
  line-height: 1.35;
  word-break: break-word;
}
.modal_cta_c_logo,
.modal_cta_desc .logo_symbol,
.modal .form_block_list,
.modal .form_block_b,
.modal .form_success,
.modal .form_error,
.modal .w-form-done,
.modal .w-form-fail,
.modal [type="submit"],
.modal a[href*="privacy"],
.modal .social-cms_list {
  display: none !important;
}
`;

if (!html.includes(".adimi-lang {")) {
  html = html.replace(
    '</style><style id="adimi-hide-pins">',
    `${extraCss}</style><style id="adimi-hide-pins">`,
  );
}

const langSwitch = `<div class="adimi-lang" data-adimi-lang-switch aria-label="Language">
  <button type="button" data-lang="en" class="is-active">EN</button>
  <button type="button" data-lang="fr">FR</button>
  <button type="button" data-lang="ar">AR</button>
</div>`;
if (!html.includes("data-adimi-lang-switch")) {
  html = html.replace("</main>", `${langSwitch}</main>`);
}

const contactInfo = `<div id="book-a-call" class="modal_cta_form">
<div class="form_block">
<div class="modal_cta_l">
  <div class="modal_cta_l_t"><div class="modal_cta_a"><h1 class="a2 b-desk" data-i18n="contact.title">Get in touch</h1><div class="a1 b-mob" data-i18n="contact.title">Get in touch</div></div><div class="u-24"></div></div>
  <div class="modal_cta_l_b"><div class="modal_cta_desc"><p class="l1" data-i18n="contact.intro">Reach me directly — WhatsApp, email, or LinkedIn.</p><div class="u-32"></div>
  <ul class="adimi-contact-list">
    <li><a href="https://wa.me/213553781225" target="_blank" rel="noopener noreferrer"><span class="adimi-contact-label" data-i18n="contact.phone">WhatsApp</span><span class="adimi-contact-value">+213 553 78 12 25</span></a></li>
    <li><a href="mailto:aibitdevdz@gmail.com"><span class="adimi-contact-label" data-i18n="contact.email">Email</span><span class="adimi-contact-value">aibitdevdz@gmail.com</span></a></li>
    <li><a href="mailto:adimi.aimen.abderrahmane@aibitdev.com"><span class="adimi-contact-label" data-i18n="contact.email">Email</span><span class="adimi-contact-value">adimi.aimen.abderrahmane@aibitdev.com</span></a></li>
    <li><a href="https://www.linkedin.com/in/aimen-abderrahmane-adimi/" target="_blank" rel="noopener noreferrer"><span class="adimi-contact-label" data-i18n="contact.linkedin">LinkedIn</span><span class="adimi-contact-value">linkedin.com/in/aimen-abderrahmane-adimi</span></a></li>
  </ul></div></div>
</div>
</div>
</div>`;

if (!html.includes("wa.me/213553781225")) {
  const start = html.indexOf('<div id="book-a-call"');
  const end = html.indexOf(
    '<div data-modal-close="" data-modal-over="" class="modal_over">',
    start,
  );
  if (start !== -1 && end !== -1) {
    html = html.slice(0, start) + contactInfo + html.slice(end);
  }
}

function tagText(exact, key) {
  if (html.includes(`data-i18n="${key}"`)) return;
  const idx = html.indexOf(exact);
  if (idx === -1) return;
  html =
    html.slice(0, idx) +
    `<span data-i18n="${key}">${exact}</span>` +
    html.slice(idx + exact.length);
}

function tagAttr(find, attr) {
  if (html.includes(attr)) return;
  html = html.replace(find, find.replace(/>/, ` ${attr}>`));
}

// Chrome
html = html.replaceAll(
  '<div class="l2">Menu</div>',
  '<div class="l2" data-i18n="nav.menu">Menu</div>',
);
html = html.replaceAll(
  '<div class="l2">Close</div>',
  '<div class="l2" data-i18n="nav.close">Close</div>',
);
html = html.replaceAll(
  '<div class="l2">Get in touch</div>',
  '<div class="l2" data-i18n="nav.contact">Get in touch</div>',
);
html = html.replaceAll(
  '<span class="adimi-theme-toggle__label">Light</span>',
  '<span class="adimi-theme-toggle__label" data-i18n="nav.light">Light</span>',
);
html = html.replaceAll(
  '<span class="adimi-theme-toggle__label">Dark</span>',
  '<span class="adimi-theme-toggle__label" data-i18n="nav.dark">Dark</span>',
);
html = html.replaceAll(
  '<div class="l2">Scroll</div>',
  '<div class="l2" data-i18n="nav.scroll">Scroll</div>',
);
html = html.replaceAll(
  '<div class="span">Software Engineer </div>',
  '<div class="span" data-i18n="hero.role.left">Software Engineer </div>',
);
html = html.replaceAll(
  '<div class="span">Flutter Developer</div>',
  '<div class="span" data-i18n="hero.role.right">Flutter Developer</div>',
);
html = html.replaceAll(
  '<div class="l2">by day</div>',
  '<div class="l2" data-i18n="hero.day">by day</div>',
);
html = html.replaceAll(
  '<div class="l2">by night</div>',
  '<div class="l2" data-i18n="hero.night">by night</div>',
);

tagText("Algeria", "arch.algeria");
tagText("Portfolio", "arch.portfolio");
tagText(
  "Newest work at the top — back to where the engineering path began",
  "arch.intro",
);
html = html.replaceAll(
  "The journey that shaped my engineering",
  '<tspan data-i18n="arch.circle">The journey that shaped my engineering</tspan>',
);
// textPath can't use tspan well in all browsers - use data-i18n on textPath via JS textContent of parent
html = html.replaceAll(
  '<tspan data-i18n="arch.circle">The journey that shaped my engineering</tspan>',
  "The journey that shaped my engineering",
);
html = html.replaceAll(
  '<textPath href="#circle-desk" startOffset="25%">The journey that shaped my engineering</textPath>',
  '<textPath href="#circle-desk" startOffset="25%" data-i18n="arch.circle">The journey that shaped my engineering</textPath>',
);
html = html.replaceAll(
  '<textPath href="#circle-mob" startOffset="25%">The journey that shaped my engineering</textPath>',
  '<textPath href="#circle-mob" startOffset="25%" data-i18n="arch.circle">The journey that shaped my engineering</textPath>',
);

const bodyKeys = [
  ["Independent practice", "tl.aibitdev.kicker"],
  [
    "The idea took shape in 2025 — the same year I registered as an Algerian auto-entrepreneur. Early 2026, AIBITDEV became an INAPI-registered brand for my independent software engineering practice. Still an auto-entrepreneur; the brand is how I present the work.",
    "tl.aibitdev.body",
  ],
  ["Healthcare SaaS", "tl.clinyxa.kicker"],
  [
    "A medical services and appointments platform for Algeria — patient Flutter app, doctor web platform, nursing home-consultation platform, medical records, reminders, blood-donation features, document sharing, and safety-related capabilities. Delivered in roughly four months. Preparing for launch while paperwork is completed.",
    "tl.clinyxa.body",
  ],
  ["Professional structure", "tl.auto.kicker"],
  ["Auto-entrepreneur", "tl.auto.title"],
  [
    "Registered as an Algerian auto-entrepreneur and treated independent software engineering more seriously — cross-platform Flutter, web, backend, and product delivery with a clearer professional frame. This is also when the AIBITDEV idea began.",
    "tl.auto.body",
  ],
  ["Expansion years", "tl.exp.kicker"],
  ["Broadening the toolbox", "tl.exp.title"],
  [
    "Web, React, Flutter, HTML/CSS/JS projects, freeCodeCamp certificates, a first personal portfolio, and client websites — including Electro Team. Breadth over a dump of every experiment.",
    "tl.exp.body",
  ],
  [
    "SBN Store — car spare parts e-commerce; up to ~4,000 products, ~2,000 updates from a single Excel invoice.",
    "tl.exp.cap1",
  ],
  ["Web / React product work and client sites (incl. Electro Team).", "tl.exp.cap2"],
  ["Flutter and mobile experiments alongside web delivery.", "tl.exp.cap3"],
  ["Food-delivery SaaS", "tl.swima.kicker"],
  [
    "Food-delivery SaaS for a local Algerian client — mobile app, web app, OpenStreetMap, Cloudflare Workers, serverless APIs. Engineering delivery completed; the client was ultimately unable to market it successfully.",
    "tl.swima.body",
  ],
  ["Professional Android", "tl.kom.kicker"],
  [
    "SaaS marketplace in KKTC (Sahibinden-class ambition). Joined as junior Android developer (Kotlin), took greater ownership after the senior developer’s departure, was promoted, and worked internationally under a company-arranged work permit. Project later discontinued due to poor management.",
    "tl.kom.body",
  ],
  ["Graduation", "tl.grad.kicker"],
  ["Mechatronics Engineering", "tl.grad.title"],
  [
    "Graduated in Mechatronics Engineering. Final-year project: design of an industrial liquid mixing machine with a boiled-water self-cleaning system — including selecting machines and components, and programming the system (that part done alone). The degree sits alongside years of independent software work already underway.",
    "tl.grad.body",
  ],
  ["Larger contracts", "tl.contracts.kicker"],
  ["Beyond freelance platforms", "tl.contracts.title"],
  [
    "External contracts beyond Fiverr — including online and crypto-related game work. Miner Land: an online miner simulator where earned coins could buy items through a company coin system. Eventually stepped away from an engagement when the project direction no longer aligned with personal values.",
    "tl.contracts.body",
  ],
  ["Freelance at scale", "tl.fiverr.kicker"],
  ["Godot delivery on Fiverr", "tl.fiverr.title"],
  [
    "Serious Fiverr work: roughly 40 games delivered, 35 reviews, and returning clients. At that time, second-best seller in the Godot niche worldwide. A milestone in consistency and trust — part of the path into software engineering, not the destination.",
    "tl.fiverr.body",
  ],
  ["First paid work", "tl.comm.kicker"],
  ["Commissioned creative work", "tl.comm.title"],
  [
    "Hobby creative work began attracting commissions and client relationships — including an engagement with an NFT project founder that did not have funding to continue. The important shift: learning to deliver for someone else.",
    "tl.comm.body",
  ],
  ["The spark", "tl.spark.kicker"],
  ["University & independent learning", "tl.spark.title"],
  [
    "While studying Mechatronics Engineering, began learning software and Godot independently — itch.io contests and challenges as a testing ground. Not a side hobby forever: the beginning of actively pursuing the field.",
    "tl.spark.body",
  ],
];

for (const [text, key] of bodyKeys) tagText(text, key);

html = html.replace(
  'class="adimi-footer__role">Software Engineer · Flutter Developer</p>',
  'class="adimi-footer__role" data-i18n="footer.role">Software Engineer · Flutter Developer</p>',
);
html = html.replace(
  'class="adimi-footer__copy">Independent software engineering practice — product, mobile, and web delivery from Algeria.</p>',
  'class="adimi-footer__copy" data-i18n="footer.copy">Independent software engineering practice — product, mobile, and web delivery from Algeria.</p>',
);
html = html.replace(
  'class="adimi-footer__label">Work</p>',
  'class="adimi-footer__label" data-i18n="footer.work">Work</p>',
);
html = html.replace(
  'class="adimi-footer__label">Connect</p>',
  'class="adimi-footer__label" data-i18n="footer.connect">Connect</p>',
);
html = html.replace(/>Journey</g, ' data-i18n="footer.journey">Journey<');
html = html.replace(
  'Built with intention · AIBITDEV',
  '<span data-i18n="footer.built">Built with intention · AIBITDEV</span>',
);
html = html.replace(
  /data-modal-cta-btn="book-a-call">Get in touch</g,
  'data-modal-cta-btn="book-a-call" data-i18n="nav.contact">Get in touch<',
);

// Hide leftover form chrome if still present after partial replace
if (html.includes("wa.me/213553781225") && html.includes("wf-form-Book-a-call")) {
  // nuclear: remove old form if both exist
  html = html.replace(
    /<form id="wf-form-Book-a-call"[\s\S]*?<\/form>/,
    "",
  );
}

fs.writeFileSync(pagePath, html);
console.log({
  lang: html.includes("data-adimi-lang-switch"),
  whatsapp: html.includes("wa.me/213553781225"),
  oldForm: html.includes("wf-form-Book-a-call"),
  i18n: (html.match(/data-i18n=/g) || []).length,
  preloaderCss: html.includes("Hide preloader copy"),
});
