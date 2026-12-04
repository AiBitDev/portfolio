import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pagePath = path.join(root, "src/mirror/page-body.html");
const indexPath = path.join(root, "index.html");

let html = fs.readFileSync(pagePath, "utf8");
let index = fs.readFileSync(indexPath, "utf8");

// --- 1) One theme toggle only: remove mobile header duplicate ---
html = html.replace(
  /<button type="button" class="adimi-theme-toggle adimi-theme-toggle--header"[\s\S]*?<\/button><div class="u-16 b-mob"><\/div>/,
  "",
);

// Make the remaining (desktop) toggle work on all breakpoints
html = html.replace(
  `.adimi-theme-toggle--header {
  position: relative;
  z-index: 5;
  margin-right: 0.75rem;
}
@media (min-width: 992px) {
  .adimi-theme-toggle--header { display: none; }
  .header-nav_list.f-desk .adimi-theme-toggle { display: inline-flex; }
}
@media (max-width: 991px) {
  .header-nav_list.f-desk .adimi-theme-toggle { display: none; }
}
.adimi-theme-toggle__row {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
}
.adimi-theme-toggle {
`,
  `.adimi-theme-toggle__row {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
}
.header-nav_list.f-desk .adimi-theme-toggle {
  display: inline-flex !important;
}
@media (max-width: 991px) {
  .header-nav_list.f-desk {
    display: flex !important;
    align-items: center;
    gap: 0.75rem;
  }
  .header-nav_list.f-desk > .u-24,
  .header-nav_list.f-desk > a[data-modal-cta-btn] {
    display: none !important;
  }
}
.adimi-theme-toggle {
`,
);

// --- 2) Restore visible hero day/night tabs (keep backgrounds usable) ---
const restoredHero = `class="hero-s_title h5"><span data-scroll-reveal="h" data-prevent-flicker="" class="a-left"><div class="span">Software Engineer </div></span><div data-prevent-flicker="" data-scroll-reveal="ctn" class="hero-s_tabs"><a hover-tab="" aria-label="by day" hover-nav-item-l2="" data-tab-trigger="day" href="#" class="nav-item w-inline-block"><div class="nav-item_label"><div hover="text" class="nav-item_label_text"><div class="l2">by day</div></div><div hover="text" class="nav-item_label_text is-2"><div class="l2">by day</div></div></div></a><div class="hero-s_tabs_divider"></div><a hover-tab="" aria-label="by night" hover-nav-item-l2="" data-tab-trigger="night" href="#" class="nav-item w-inline-block"><div class="nav-item_label"><div hover="text" class="nav-item_label_text"><div class="l2">by night</div></div><div hover="text" class="nav-item_label_text is-2"><div class="l2">by night</div></div></div></a></div><span data-scroll-reveal="h" data-prevent-flicker="" class="a-right"><div class="span">Flutter Developer</div></span></h3>`;

html = html.replace(
  /class="hero-s_title h5 adimi-hero-roles">[\s\S]*?<\/h3>/,
  restoredHero,
);

// Soften orange force on hero title so day/night labels stay readable
html = html.replace(
  `.hero-s_title .span,
.benefits-intro-s .h2,
.c1 {
  color: var(--adimi-orange) !important;
}`,
  `.hero-s_title .a-left .span,
.hero-s_title .a-right .span,
.adimi-timeline__kicker,
.c1 {
  color: var(--adimi-orange) !important;
}`,
);

// --- 3) Logo CSS: stop fighting Slater — only center the mark inside the existing cell ---
const oldLogoBlock = `/* Header mark + logo centering */
.header-logo {
  display: block !important;
  position: fixed;
}
.header-logo .logo_symbol.header {
  position: absolute !important;
  inset: 0 !important;
  width: 42% !important;
  height: 42% !important;
  max-width: none;
  max-height: none;
  margin: auto !important;
  transform: none !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  z-index: 1;
}
.header-logo .header-logo_bg {
  position: absolute !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
}
.header-logo .logo.w-embed {
  width: 100% !important;
  height: 100% !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  position: relative;
}
.header-logo .adimi-logo-stack {
  position: relative;
  display: block;
  width: 78%;
  height: 78%;
  margin: auto;
}
.header-logo .adimi-logo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: auto;
  object-fit: contain;
  object-position: center center;
  transition: opacity 0.45s ease;
}
.header-logo .adimi-logo--white { opacity: 1; }
.header-logo .adimi-logo--orange-light { opacity: 0; }
html[data-adimi-theme="light"] .header-logo .adimi-logo--white { opacity: 0; }
html[data-adimi-theme="light"] .header-logo .adimi-logo--orange-light { opacity: 1; }`;

const newLogoBlock = `/* Header mark: center artwork inside Slater/Webflow cell (no layout overrides) */
.header-logo .logo_symbol.header,
.header-logo .logo.w-embed {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}
.header-logo .adimi-logo-stack {
  position: relative;
  display: block;
  width: 2.6rem;
  height: 2.6rem;
  flex: 0 0 auto;
}
.header-logo .adimi-logo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center center;
  transition: opacity 0.45s ease;
}
.header-logo .adimi-logo--white { opacity: 1; }
.header-logo .adimi-logo--orange-light { opacity: 0; }
html[data-adimi-theme="light"] .header-logo .adimi-logo--white { opacity: 0; }
html[data-adimi-theme="light"] .header-logo .adimi-logo--orange-light { opacity: 1; }`;

if (html.includes(oldLogoBlock)) {
  html = html.replace(oldLogoBlock, newLogoBlock);
} else {
  console.warn("logo block exact match failed — patching via regex");
  html = html.replace(
    /\/\* Header mark \+ logo centering \*\/[\s\S]*?html\[data-adimi-theme="light"\] \.header-logo \.adimi-logo--orange-light \{ opacity: 1; \}/,
    newLogoBlock,
  );
}

// --- 4) Modal must stay usable; don't force theme colors onto modal in a way that hides it ---
if (!html.includes("/* modal safety */")) {
  html = html.replace(
    ".adimi-ext-link { color: inherit;",
    `/* modal safety */
.modal,
[data-modal-cta],
.modal_cta {
  visibility: visible;
}
[data-modal-cta].is-active,
.modal.is-active,
.modal[data-active="true"] {
  pointer-events: auto;
}

.adimi-ext-link { color: inherit;`,
  );
}

// --- 5) Footer HTML if missing ---
if (!html.includes("data-adimi-footer")) {
  const footer = `
<footer class="adimi-footer" data-adimi-footer>
  <div class="adimi-footer__inner">
    <div>
      <p class="adimi-footer__brand">Adimi Aimen</p>
      <p class="adimi-footer__role">Software Engineer · Flutter Developer</p>
      <p class="adimi-footer__copy">Independent software engineering practice — product, mobile, and web delivery from Algeria.</p>
    </div>
    <div>
      <p class="adimi-footer__label">Work</p>
      <div class="adimi-footer__links">
        <a href="https://www.aibitdev.com/" target="_blank" rel="noopener noreferrer">AIBITDEV</a>
        <a href="https://www.clinyxa.com/" target="_blank" rel="noopener noreferrer">Clinyxa</a>
        <a href="#journey">Journey</a>
      </div>
    </div>
    <div>
      <p class="adimi-footer__label">Connect</p>
      <div class="adimi-footer__links">
        <a href="https://www.linkedin.com/in/aimen-abderrahmane-adimi/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="#" data-modal-cta-btn="book-a-call">Get in touch</a>
      </div>
    </div>
  </div>
  <div class="adimi-footer__bottom">
    <span>© 2026 Adimi Aimen Abderrahmane</span>
    <span>Built with intention · AIBITDEV</span>
  </div>
</footer>`;
  html = html.replace("</main>", `${footer}</main>`);
}

// Keep pins hidden via CSS only (already present)
// Ensure Explore CTA size stays readable with px
if (!html.includes("clamp(26px, 2.8vw, 36px)")) {
  html = html.replace(
    /font-size: clamp\([^)]+\) !important;\s*line-height: [^;]+ !important;\s*letter-spacing: [^;]+;\s*font-weight: 600;/,
    `font-size: clamp(26px, 2.8vw, 36px) !important;
  line-height: 1.1 !important;
  letter-spacing: 0.02em;
  font-weight: 600;`,
  );
}

fs.writeFileSync(pagePath, html);

// --- index: theme patches must not hard-lock dark bg ---
index = index.replace(
  /<style id="adimi-theme-patches">[\s\S]*?<\/style>/,
  `<style id="adimi-theme-patches">
  html[data-adimi-theme="dark"],
  html[data-adimi-theme="dark"] body {
    background-color: #140e0b !important;
  }
  html[data-adimi-theme="light"],
  html[data-adimi-theme="light"] body {
    background-color: #fff3ea !important;
  }
</style>`,
);

fs.writeFileSync(indexPath, index);

const toggleCount = [...html.matchAll(/data-adimi-theme-toggle/g)].length;
console.log({
  toggles: toggleCount,
  headerDupGone: !html.includes("adimi-theme-toggle--header"),
  dayTab: html.includes('data-tab-trigger="day"') && html.includes(">by day<"),
  nightTab: html.includes(">by night<"),
  hiddenTabs: html.includes('hero-s_tabs" hidden'),
  footer: html.includes("data-adimi-footer"),
  softLogo: html.includes("no layout overrides"),
  getInTouch: html.includes('data-modal-cta-btn="book-a-call"'),
});
